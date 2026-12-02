# 后台设置联动审计

日期：2026-12-02  
范围：`/console` 后台设置、内容设置、Site Control、Page Text/SEO、Profile、Marketing、Registry、AI Provider，以及这些配置对应的公开页面/API。  
方式：只读代码审计，不改源码、不执行构建。

## 工作区修复状态

审计后，当前工作区已继续处理以下问题：

- 首页 About 改为读取 `content.profile.about`，并允许保存空字符串清空。
- 移除代理层对静态 Feature Flags 的业务重定向，统一由 App Layout 的数据库开关守卫。
- 禁用 Block 后，详情页会直接 `notFound()`。
- Site SEO 字段改为始终写入，空字符串可以真正恢复默认值。
- Numbers 以数组顺序作为公开排序，空数组表示真正清空。
- `site_settings` 写入统一改为单行 upsert，避免缺行时“保存成功但 0 行更新”。
- Profile OG 图与关键词接入站点 metadata，Chat 语料改为读取数据库 Profile 与 Feature Flags。
- 营销内容在已初始化但为空时不再回退静态推荐语/赞助商。
- Command Menu 和声音 Provider 改为消费数据库 Feature Flags。
- 页脚 Analytics 状态改为读取后台 Analytics 配置。
- 新增外观字体、封面黑白开关、页头动作、页脚字段、导航拖拽和首页区块拖拽配置。

## 结论

当前工作区里，用户指出的“个人资料关于保存后前台不生效”已经被修正：

- `src/app/[locale]/(app)/page.tsx:135` 把 `content.profile.about` 传给 `Hello`
- `src/features/portfolio/components/hello.tsx:26` 优先渲染传入的 `about`
- `src/features/content/db-mappers.tsx:91` 会使用数据库中的 `profile.about`

因此这一项需要重新部署后再做一次线上验收，不能只依赖旧构建产物。

但“后台即代码配置”还没有完全成立。当前最重要的未解决问题是：

1. Feature Flags 在代理层仍读取静态 `FEATURES`，后台开启 `components` 等静态关闭的能力时，请求会先被代理重定向，根本到不了前台页面。
2. Blocks 的禁用状态只过滤列表/解析结果，详情页仍能从静态路由直接访问被禁用的 Block。
3. 个人资料的 OG 图、关键词、站点标识、VCard、AI 语料等仍有保存后不消费的字段。

## P0

### P0-1 后台开启 Feature Flag 后，路由仍被静态代理拦截

证据：

- `src/features/admin/site-config/site-config-form.tsx:175` 的 Feature Flags 会保存到 Site Control。
- `src/features/content/site-config-content.ts:367-378` 的 `getPublicFeatureFlags()` 会读取数据库覆盖值。
- `src/proxy.ts:25` 在路由进入页面前调用 `getFeatureRedirect()`。
- `src/i18n/path.ts:67` 调用 `isPathEnabled(localizedPath.pathname)` 时没有传入数据库 Feature Flags，因而使用 `src/config/features.ts` 的静态默认值。
- `src/config/features.ts:10` 当前 `components: false`，即使后台把它改成 `true`，代理仍按静态 `false` 重定向。

根因：

代理层没有读取数据库 Feature Flags，`isPathEnabled` 的默认参数把“没有传值”解释成静态配置。数据库动态开关只对 `src/app/[locale]/(app)/layout.tsx:41-43` 的页面守卫有效，但请求经常先被代理拦掉。

修复建议：

- 让 Feature Flags 成为单一运行时 resolver；代理无法安全查库时，移除代理层的业务重定向，只保留 locale/路径规范化，由 App Layout 做 DB guard；或使用 edge 可读的轻量配置投影。
- `isPathEnabled` 不应在业务路径上默认静默回退静态值，至少要区分“静态构建默认”和“运行时数据库值”。
- 补充 `/components`、`/blocks`、`/craft`、`/stats` 的开启/关闭双向验收。

验收：

1. 后台把 `components` 从 `false` 设为 `true`，访问 `/components` 返回 200。
2. 后台再关闭，访问 `/components` 返回首页或 404，而不是旧静态行为。
3. 同样验证 `craft`、`blocks`、`stats`、`chat`、`resume`。

### P0-2 Blocks 禁用后，详情页仍可直接访问

证据：

- `src/features/content/registry-resolver.ts:67-68` 会在公开 Block 列表中过滤 `enabled === false`。
- `src/app/[locale]/(app)/(blocks)/blocks/(view)/[category]/[name]/page.tsx:33-35` 使用 `force-static`、`dynamicParams = false`。
- 同文件 `39-49` 的 `generateStaticParams()` 使用全部静态 Block，不读取公开 resolver。
- 同文件 `152-153` 只把 `getPublicBlocks()` 用于覆盖文案；没有在 `publicBlocks.find(...)` 为空时 `notFound()`。
- 同文件 `188-317` 仍会渲染 `BlockDisplay`，因此被后台禁用的 Block 仍可通过详情 URL 打开。

对比：组件详情页在 `src/app/[locale]/(app)/(docs)/components/[slug]/page.tsx:163-169` 会对 `getPublicComponentDocs()` 的结果做 `notFound()`，说明这是 Block 路由单独的缺口。

修复建议：

- 详情页必须同时校验 `getRegistryItem(name)` 存在且 `getPublicBlocks(locale)` 中存在同 name 的公开项；任一为空立即 `notFound()`。
- `generateStaticParams()` 改用公开 resolver，或保证详情页动态校验后再生成。
- 修改后加上“禁用 Block 详情直达”回归用例。

## P1

### P1-1 个人资料的 OG 图和关键词保存后没有公开消费

证据：

- `src/features/content/db-mappers.tsx:102-103` 将 `profile.ogImageUrl` 和 `profile.keywords` 映射到公开 Profile。
- `src/i18n/metadata.ts:58-65` 的站点 metadata 实际读取 `siteSeo` 的 `ogImageUrl` 和 `siteKeywords`，而不是 Profile 的 OG/关键词。
- `src/features/chat/corpus.ts:40-46` 的聊天语料仍使用静态 `USER.keywords`，不读取数据库 Profile。
- `src/features/admin/profile/profile-form.tsx:179-190` 提供了 OG 图上传，但公开页面没有对应的 fallback 消费点。

影响：管理员上传个人 OG 图、修改关键词后，公开 OG 和聊天知识仍不会变化；这属于“保存成功但前台无效果”的典型问题。

修复建议：

- `getSiteMetadata()` 在没有 Site SEO OG 时回退到 `profile.ogImage`；或者删除 Profile OG 字段并在 UI 明确说明它只用于其他用途。
- 明确关键词来源：站点 SEO 关键词与个人关键词只保留一个主来源，或将个人关键词作为 Site SEO 的空值 fallback。
- Chat corpus 改为从 `getPublicProfile()` 读取；如果聊天必须保持静态构建，则明确标注并去掉后台可编辑的误导字段。

### P1-2 Site SEO 字段无法清空，旧值会永久保留

证据：

- `src/features/admin/page-text/actions.ts:129` 只在值非空时写入 `stored`。
- 同文件 `136-138` 用 `stored` 整体覆盖 `siteSeo`。
- `src/features/page-text/data/queries.ts:145-160` 则以空值回退到默认文案。

影响：管理员已经保存过自定义标题/描述/图标 URL/Manifest 字段后，即使把输入框全部清空并保存，旧值仍会留在数据库，无法恢复默认值。

修复建议：

- 对每个 `SITE_SEO_FIELDS` 字段始终写入（空字符串保留为空），渲染时再把空解释为默认；或使用显式清除操作，不要靠“省略字段”表达清除。
- 添加“设置 -> 清空 -> 恢复默认”的回归测试。

### P1-3 Numbers 的拖拽顺序与公开排序不一致

证据：

- `src/features/admin/site-config/site-config-form.tsx` 的数组编辑器支持拖拽，但拖拽只改变数组顺序，不会同步每个 Number 的 `order` 字段。
- `src/features/content/site-config-content.ts:463-467` 优先使用每条记录的 `order`。
- 同文件 `484-486` 最终按 `a.order - b.order` 排序。
- 同文件 `441-443` 在保存数组为空时直接返回静态默认 Numbers，无法表达“清空数字”。

影响：后台拖动 Numbers 不会改变前台顺序；清空 Numbers 也会被默认数据覆盖。

修复建议：

- 拖拽结束后重写 `order` 字段，或 resolver 以数组下标作为顺序，只把 `order` 作为兼容旧数据的 fallback。
- 区分“未配置”（`null`）和“已配置但为空”（`[]`）；后者应返回空数组。

### P1-4 Analytics 部分设置没有真正影响公开站点

证据：

- `src/lib/openpanel.ts:4-8` 的客户端实例只读取 `NEXT_PUBLIC_OPENPANEL_CLIENT_ID`。
- `src/features/portfolio/data/insights.ts:53-55` 服务端 Insights 会读取后台 `openpanelClientId`，但客户端事件追踪不会。
- `src/lib/events.ts:3-40` 的 `trackEvent()` 不检查后台 `analytics.enabled`。
- `src/components/site-footer-cad.tsx:81` 的 Analytics 状态只读取 `NEXT_PUBLIC_OPENPANEL_CLIENT_ID`，不读取后台 `analytics.enabled`。
- `src/features/admin/site-config/site-config-form.tsx:204` 保存了 `wakatime.username`，但 `src/app/api/wakatime/route.ts:17-21` 和 `src/app/[locale]/(app)/(pages)/stats/page.tsx:60-67` 只使用 API Key。

影响：后台的 OpenPanel Client ID、Analytics 总开关、WakaTime 用户名存在“保存但无效”的字段。部分字段可能是有意仅用于服务端，但 UI 没有说明。

修复建议：

- 将公开 Client ID 通过服务端注入的 runtime config 传给客户端 `op`，并让 `trackEvent()` 受 `analytics.enabled` 控制。
- WakaTime 只保留实际使用的字段；否则实现用户名到 API 的映射，或在后台标注为暂不支持。
- Footer 的 Analytics 状态使用同一份有效配置和 enabled 状态。

### P1-5 Feature Flags 在 Command Menu、声音、Chat 语料中仍读取静态值

证据：

- `src/components/command-menu.tsx:34` 导入静态 `FEATURES`。
- 同文件 `220`、`267`、`402-464`、`478` 使用静态 `FEATURES`/`isPathEnabled` 过滤命令菜单。
- `src/components/providers.tsx:33` 用静态 `FEATURES.sound` 决定是否挂载 `LinkClickSound`。
- `src/features/chat/corpus.ts:119`、`150-151` 用静态 `FEATURES` 决定语料是否包含书签/组件/博客。

影响：数据库 Feature Flags 即使被 App Layout 读到，命令菜单、声音和 Chat 的索引仍保持构建时的状态。

修复建议：

- Command Menu/Provider 改为接收服务端解析后的 Feature Flags props。
- Chat corpus 在构建/请求时使用同一个 resolver，而不是模块顶层静态常量。
- 删除所有业务组件对 `FEATURES` 的直接导入，统一通过 `getPublicFeatureFlags()` 或 props。

### P1-6 首页营销内容无法通过后台清空

证据：

- `src/app/[locale]/(app)/page.tsx:100-115` 将数据库 Testimonials 和静态 `TESTIMONIALS_1/2` 相加；数据库清空后仍满足 `hasTestimonials`。
- `src/features/portfolio/components/testimonials.tsx:45-50` 在 `items` 为空时回退 `STATIC_TESTIMONIALS`。
- `src/features/portfolio/components/sponsors.tsx:28`、`src/features/portfolio/components/sponsors-carousel.tsx:16` 在 props 为空时回退静态 `SPONSORS`。
- `src/features/content/marketing-content.ts:28` 只用 `hasDatabaseUrl()` 判断是否读取 DB，不判断 `contentSeededAt`，与 `src/features/content/public-content.tsx:76-85` 的“未初始化”语义不一致。

影响：后台删除所有推荐语/赞助商后，首页仍可能显示静态内容；未初始化数据库和“管理员清空”在前台表现不一致。

修复建议：

- 让 marketing resolver 返回 `{ source: "ready" | "unconfigured" | "seeded-empty" | "unavailable" }`，首页只在 `unconfigured/unavailable` 时使用静态 fallback。
- Testimonials、Sponsors、SponsorsCarousel 接收明确的 `empty` 状态，不要在组件内部凭 `items.length === 0` 猜 fallback。

### P1-7 Registry 组件预览和详情页缓存没有完整联动

证据：

- `src/features/content/registry-resolver.ts:123-124` 会为 Component 生成 `overrideHref` 和 `overridePreviewUrl`。
- `src/features/portfolio/components/components.tsx:66` 和 `src/app/[locale]/(app)/(pages)/components/page.tsx:240` 只使用 `overrideHref`，没有使用 `overridePreviewUrl`。
- `src/features/admin/marketing/actions.ts:292-303` 注册表变更只 revalidate 首页、Blocks/Components 列表，不包含具体详情页。
- Block/Component 详情页均为 `force-static`、`revalidate = false`、`dynamicParams = false`（`src/app/[locale]/(app)/(blocks)/blocks/(view)/[category]/[name]/page.tsx:33-35`、`src/app/[locale]/(app)/(docs)/components/[slug]/page.tsx:45-47`）。

影响：后台给 Component 设置预览图没有公开展示；Block/Component 详情的标题、描述、预览变更可能在已有静态页面中继续显示旧值，直到重新构建/重新部署。

修复建议：

- 在 Component 列表/详情增加预览图消费，或明确移除该字段。
- 注册表变更按具体 path revalidate，或让详情页使用可刷新动态渲染。
- 对详情页的隐藏状态做 P0-2 的 guard。

### P1-8 site_settings 的写入没有验证目标行存在

证据：

- `src/features/admin/settings/actions.ts:54-63` 对 `siteSettings` 执行 update，where 为 id=1。
- `src/features/admin/content-settings/actions.ts:38-40` 同样只 update。
- `src/features/admin/page-text/actions.ts:136-138` 同样只 update。

影响：如果数据库种子或迁移未创建 `site_settings` 行，后台保存返回成功，但实际上 0 行被更新。首页区块顺序、SEO、Resume/Analytics/Chat 配置都会静默不生效。

修复建议：

- 使用 `insert ... onConflictDoUpdate`（site_settings 的单行 upsert），或检查 update 影响行数并返回明确错误。
- 在后台健康检查中显示 `site_settings` 行状态。

### P1-9 Site Control 保存缺少分域 schema 校验

证据：

- `src/features/admin/site-config/config-actions.ts:25-66` 只校验 key、JSON、顶层对象/数组和 Feature Flags 的布尔值。
- navigation、footer、appearance、integrations、numbers、recognition 没有逐字段 Zod 校验。
- 解析器会在 `src/features/content/site-config-content.ts` 中静默丢弃非法 key/项，后台仍显示“已保存”。

影响：管理员手填非法导航 key、footer key、URL 或数字字段时，保存成功但前台无变化，且没有字段级错误。

修复建议：

- 为每个 section 定义 Zod schema，并在 action 中返回 fieldErrors。
- 对 key 字段使用 Select/枚举，对 URL、颜色、字体 ID 做服务端校验。
- 保存后校验 resolver 结果并给出可见预览。

## P2

### P2-1 Profile Website / Name Pronunciation 仍是静态字段

- `src/features/admin/profile/schema.ts:9-24` 没有 `website`、`namePronunciationUrl`。
- `src/features/portfolio/types/user.ts:21`、`src/features/portfolio/types/user.ts:43` 仍保留这些公开字段。
- `src/features/portfolio/data/user.ts:19` 的 website 是静态值，`src/app/[locale]/(print)/resume/page.tsx:147` 和 `src/app/vcard/route.ts:19` 仍直接使用静态 `USER.website`。

### P2-2 VCard 完全绕过后台 Profile

- `src/app/vcard/route.ts:6` 导入静态 `USER`。
- `src/app/vcard/route.ts:15-33` 使用静态姓名、地址、邮箱、网站、电话、头像和公司。
- 因此个人资料保存不会更新下载的 vCard。

### P2-3 Site SEO 的 ogFallbackUrl 已定义但没有消费

- `src/features/page-text/lib/site.ts:205` 定义了 `ogFallbackUrl`。
- `src/i18n/metadata.ts:65` 只读取 `ogImageUrl`，没有 OG 生成失败时的 fallback 逻辑。
- Manifest 的第一个图标在 `src/app/manifest.webmanifest/route.ts:15-24` 会在自定义 `icon192Url` 时重复输出同一 192px 图标。

### P2-4 JSON-LD 的站点身份仍使用静态 SITE_INFO

- `src/app/[locale]/layout.tsx:41-42` 的 WebSite JSON-LD 使用 `SITE_INFO.name/url`。
- `src/i18n/metadata.ts:174` 的自定义页面 OG 也使用 `SITE_INFO.name`。
- 后台修改 Site SEO 的 site title/short name 后，浏览器 metadata 可能更新，但 JSON-LD/自定义 OG siteName 仍是旧值。

### P2-5 首页空值/组件清空语义不统一

- `src/features/portfolio/components/hello.tsx:26` 用 `about || portfolio("user.about")`，管理员无法把“关于”清空为真正空态。
- `src/components/site-footer-cad.tsx` 的空 title/description 会回退到默认值，无法表达清空。
- 这些是产品语义问题，不是数据库丢失问题，但应统一定义“空字符串”的含义。

### P2-6 签名字体和装饰手写体会共用同一 CSS 变量

- `src/components/brand-signature.tsx:65` 使用 `font-handwritten`。
- `src/features/portfolio/components/handwritten-note.tsx:8` 也使用 `font-handwritten`。
- 后台修改“动态签名字体”会顺带改掉页面装饰手写体。若两者应独立，需拆分为 `--font-signature` 和 `--font-handwriting`。

## 已核对通过的链路

- 首页区块顺序：`src/features/portfolio/lib/home-sections.ts:37` 解析顺序，后台 `home-sections-form.tsx:25` 初始化，公开页 `src/app/[locale]/(app)/page.tsx:131` 消费。
- 个人资料 About：当前工作区 `page.tsx:135` 传 `content.profile.about`，`hello.tsx:26` 优先使用；需要部署后线上验证。
- Site Control 外观：`getPublicAppearance()` 读取 `appearance`，根布局 `src/app/[locale]/layout.tsx:119-120` 注入 `data-cover-grayscale` 和字体 CSS 变量。
- 导航动作/菜单：`getPublicNavigation()` 解析 actions/main/more/mobile，Header/BottomNav 消费；`moreLabel` 已接线。
- 页脚字段：`getPublicFooter()` 解析 `items/columns/links`，`src/components/site-footer-cad.tsx` 按配置渲染。
- Registry 列表 resolver：`src/features/content/registry-resolver.ts` 已处理 enabled、sort、title/description、href、preview；已有 `registry-resolver.test.ts`。
- Resume/Chat 服务端配置：`src/features/admin/content-settings/actions.ts` 有 revalidate，Resume 和 Chat API 读取 `contentConfig`。

## 建议的回归顺序

1. 先在线上部署当前修复，验证 Profile About。
2. 修 P0-1 的 Feature Flag 运行时 resolver，做所有能力的开启/关闭测试。
3. 修 P0-2 的 Block 详情 guard，做禁用直达测试。
4. 修 Profile OG/Keywords、Site SEO 清空、Numbers 排序、Analytics 设置。
5. 最后处理营销空态、VCard、JSON-LD 和 Registry 详情缓存。
