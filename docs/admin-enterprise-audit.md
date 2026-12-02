# SpaceDo Admin Enterprise Audit

日期：2026-12-02  
范围：`/console` 全部后台、`src/features/admin/**`、`src/config/**`、`src/features/content/**`、公开页面与 API。  
目标：所有需要改代码/JSON 才能生效的站点配置，都必须有完整可视化后台，并且保存后能被公开页面真实读取。

## 结论

内容型 CMS 已经基本完整：Profile、Social Links、Experience、Education、Projects、Tech Stack、Bookmarks、Blog、Media、Page Text/SEO 都有真实 CRUD。

但“后台即代码配置”还不成立。当前主要问题不是页面少，而是：

1. 一部分配置只有 JSON 文本框；
2. 一部分代码常量根本没有后台入口；
3. 一部分后台字段保存了，但公开页面仍读源码或别的配置源；
4. 一部分开关/排序/链接/预览图是“假生效”；
5. Secret 仍有明文 JSON 存储；
6. 双语导航、页脚和全站品牌信息无法分别配置。

结论：**内容后台可用，系统配置后台需要重构，不是再补几个页面就能解决。**

## 后台覆盖矩阵

| 域 | 现有后台 | 真实数据源 | 公开接线 | 结论 |
| --- | --- | --- | --- | --- |
| Profile | `/console/profile` | `profile` 表 | 已接 | 完整 |
| Social Links | `/console/social-links` | `social_link` 表 | 已接 | 完整 |
| Experience | `/console/experience` | `experience` 表 | 已接 | 完整 |
| Education | `/console/education` | `education` 表 | 已接 | 完整 |
| Projects | `/console/projects` | `project` 表 | 已接 | 完整 |
| Tech Stack | `/console/tech-stack` | `tech_stack` 表 | 已接 | 完整 |
| Bookmarks | `/console/bookmarks` | bookmark 表 | 已接 | 完整 |
| Blog | `/console/blog` | post 表 + Markdown | 已接 | 完整 |
| Media | `/console/media` | media 表 + 文件服务 | 已接 | 完整 |
| Page Text / SEO | `/console/page-text`、`/console/seo` | `site_settings` | 已接 | 基本完整 |
| Testimonials / Timeline / Sponsors / Craft | `/console/marketing` | 独立内容表 | DB 为空时会回退静态数据 | 可用但有 fallback 语义缺口 |
| Blocks / Components | `/console/marketing` 的 Registry tab | `registry_override` + 源码 registry | 只覆盖部分字段，且存在假生效 | **P0** |
| Navigation / Footer | `/console/site-config` | `site_config` JSON | 已接，但仅单语言字符串 | **P0/P1** |
| Feature Flags | `/console/site-config` | `site_config` JSON | 路由和 sitemap 仍读静态 `FEATURES` | **P0** |
| Numbers | `/console/site-config` | `site_config` JSON | 已接 | 交互不可接受 |
| Recognition | `/console/site-config` | `site_config` JSON | 已接 | 交互不可接受 |
| Integrations | `/console/site-config` + `/console/analytics` | 两套配置 | 只有 GitHub 真正读取 integrations | **P0/P1** |
| Resume | `/console/resume` | `site_settings.content_config.resume` | 已接 | 基本完整 |
| Analytics | `/console/analytics` | `site_settings.content_config.analytics` | Insights/WakaTime 仍用旧配置 | **P1** |
| Chat | `/console/chat` | `site_settings.content_config.chat` | 已接 | 基本完整 |
| AI Provider | `/console/ai-provider` + 编辑器 Settings | `site_config.ai_provider` + localStorage | 编辑器与服务端配置仍分离 | **P1** |
| Home Sections | `/console/settings` | `site_settings.home_sections` | 只覆盖 6 个区块，不支持排序 | **P1** |
| 品牌 / Site Identity | 无 | `BRAND_NAME`、`SITE_INFO`、`USER` | 源码直接读取 | **P1** |
| JSON-LD / License / Theme Colors | 无 | `src/config/json-ld.ts`、`site.ts` | 源码直接读取 | **P2** |
| Carbon Ads / Ad placements | 无（只读 env） | `src/config/ads.ts` | env 直接读取 | **P2** |
| Registry namespace / categories | 无 | `src/config/registry.ts` | 源码直接读取 | **P2** |
| Audit log / roles / versioning / export | 无 | 无 | 无 | **P2** |

## P0：会误导管理员或造成安全/数据链路缺口

### P0-1 Blocks / Components 是“假配置”

现状：

- `getOverrides()` 先过滤 `enabled = true`，之后才判断 `enabled !== false`，所以关闭显示不会隐藏条目。
- `sortOrder` 只影响 override 查询结果，没有重排源码 registry。
- `href`、`previewMediaId` 已保存，但公开 Blocks 仍使用自动路径和内置 mockup。
- Blocks 列表和首页仍优先使用静态 `getBlockCopy()`，后台标题/描述可能被覆盖。
- 后台只能手填内部 `name/slug`，没有从代码 registry 列出可选项，填错静默无效果。
- Components 同样没有真正使用 href/preview/sort。

影响：管理员会在后台看到“显示/排序/链接/预览图”，但公开页面不按设置变化。这不是企业后台，而是危险的伪配置。

### P0-2 Site Control 仍是 JSON 编辑器

现状：导航、页脚、Feature Flags、Numbers、Recognition、Integrations 六个区块全部是 `<Textarea>` JSON。

影响：

- 管理员必须理解内部 schema；
- 保存只做浅层 JSON 校验，错误字段可能被 adapter 静默丢弃；
- 没有字段级错误、预览和来源说明；
- 与“企业级可视化配置”目标直接冲突。

### P0-3 Feature Flags 不是全局 kill switch

现状：`src/proxy.ts`、sitemap 和部分路由仍读静态 `FEATURES`。后台关闭功能后：

- 直接 URL 仍可能访问；
- sitemap 仍可能输出；
- 已保存的导航/页脚 override 不会自动按 feature 过滤；
- 首页部分区块只隐藏入口，不保证数据/路由关闭。

### P0-4 Integrations 有两套配置源

现状：

- Site Control 保存 `site_config.integrations`；
- Analytics 页面保存 `content_config.analytics`；
- Insights/WakaTime 主要读后者；
- 只有 GitHub Contributions 真正读取 `site_config.integrations`；
- 没有连接测试、最近同步状态、字段级错误。

影响：管理员在两个页面重复配置，保存后可能“后台成功、前台不生效”。

### P0-5 Analytics / Chat Secret 仍是明文 JSON

现状：`wakatimeApiKey`、`openpanelClientSecret`、Chat `apiKey` 存在 `site_settings.content_config` JSON 中。AI Provider 已使用 AES-GCM，但其他密钥没有同等保护。

影响：数据库只读权限、备份或日志泄露会直接暴露第三方凭据。

## P1：配置不完整、双语/来源/体验不一致

### P1-1 导航和页脚不能按中文/英文分别配置

`PublicNavItem.title` 和 Footer title/description 是单字符串；同一个覆盖会同时影响 zh/en。站点是双语，这不符合企业级配置。

### P1-2 营销内容无法清空

Testimonials、Timeline、Sponsors、Craft 在 DB 空数组时回退静态数据。管理员无法表达“已启用但清空”，也无法区分“数据库未初始化”和“管理员删光了”。

### P1-3 首页区块配置不完整

`HOME_SECTIONS` 只有 hello、stack、experience、education、projects、blog：

- Numbers、Recognition、Testimonials、Sponsors、Components、Blocks 不在统一模型中；
- 不支持区块排序；
- 只能通过 Feature Flag 或删除数据间接隐藏。

### P1-4 品牌/Site Identity 没有后台

品牌名、站点 URL、description、ogImage/ogVideo、keywords、source repo、sponsorship URL、UTM、license、theme colors 仍散落在：

- `src/config/brand.ts`
- `src/config/site.ts`
- `src/config/json-ld.ts`
- `src/features/portfolio/data/user.ts`

### P1-5 AI Provider 仍然分裂

服务端 `/console/ai-provider` 与编辑器内浏览器 Settings 是两套体验。服务端默认 endpoint/model 没有自然预填到编辑器；浏览器 Key 仍是 localStorage。

### P1-6 Registry 没有“目录”体验

Blocks/Components 需要一个由源码 registry 自动生成的目录：

- 自动列出全部 Block/Component；
- 用户只选择，不手填 slug；
- 显示来源、当前 override、前台链接；
- 支持启停、排序、双语元数据、预览图、打开前台；
- 禁止创建“代码里不存在的 Block 实现”。

### P1-7 静态 fallback 掩盖配置错误

公开 adapter 在 DB 不可用、表未迁移、数据为空时都可能静默 fallback。后台没有显示当前生效来源（DB/static/unavailable），排查困难。

## P2：企业级运营能力缺失

- 没有配置审计日志（谁在何时改了什么）。
- 没有草稿/发布/版本回滚。
- 没有配置导入/导出/备份恢复。
- 没有角色权限（目前是单管理员）。
- 没有连接测试、同步状态和失败重试面板。
- 没有字段级校验错误和配置预览。
- 后台新增页仍有硬编码中文，未全部进入 i18n。
- Registry/站点配置保存后的静态 ISR 刷新依赖 `revalidatePath`，缺少端到端验证。

## 建议的目标架构

### 1. 统一系统配置注册表

为每个配置域定义：

- 唯一 key；
- Zod schema；
- 默认值；
- 中文/英文 label 和帮助文案；
- 读取 resolver；
- 写入 action；
- 公开读取 adapter；
- “当前来源”状态。

后台由 schema 生成结构化表单，不再出现原始 JSON。

### 2. Registry Catalog

新增一个由源码 registry 自动生成的目录：

- 后台自动列出 Block/Component；
- 每个条目一个 override 表单；
- 选择而非手填 name；
- 公开 resolver 统一处理 enabled/sort/href/preview/双语文案；
- 所有字段保存后必须有公开读取测试。

### 3. Feature Resolver

统一：

- `static defaults` → `DB overrides`；
- 页面/布局做动态 guard；
- sitemap、RSS、llms、导航、首页统一读取；
- 后台展示每个 feature 的实际状态和路由影响。

### 4. Integrations + Secret Vault

- GitHub/Insights/WakaTime 只有一个配置源；
- Secret 使用 AES-GCM 或独立 secrets 表；
- 后台只显示 masked/hasKey；
- 提供连接测试和最近同步状态。

### 5. 内容与配置来源可见

每个公开区块显示：

- DB override；
- 静态 fallback；
- 数据库不可用；
- 已启用但为空。

禁止用静态数据掩盖配置错误。

## 实施顺序

**Phase 1（P0，先保证不是假后台）**

1. Blocks/Components catalog + 公开 resolver 完整接线。
2. Site Control 去掉 JSON，改为结构化表单。
3. Feature Flags 统一 resolver + 路由/sitemap/导航 guard。
4. Integrations 单一配置源 + 连接测试。
5. Analytics/Chat secret 加密。

**Phase 2（P1，补齐企业配置面）**

1. 导航/页脚 zh/en。
2. 营销内容空态与 fallback 语义。
3. 首页区块完整模型 + 排序。
4. 品牌/Site Identity/JSON-LD/Registry categories/Ads 可视化。
5. AI Provider 预填与统一。

**Phase 3（P2，运营能力）**

1. 审计日志、版本、回滚。
2. 导入/导出/备份。
3. 角色权限、字段级校验、配置预览。

## 验收标准

完成后必须满足：

- 后台每个可保存字段都有结构化控件，不出现原始 JSON。
- 后台保存后，公开页面读取同一个 resolver。
- 关闭、排序、链接、预览图、双语字段都有公开页面测试。
- 任何静态 fallback 都能在后台显示来源。
- Secret 不出现在公开 snapshot、client props 或明文数据库中。
- 所有 Feature Flag 能影响路由、导航和 sitemap。
- `check-types`、`i18n:check`、`vitest`、`build` 全部通过。

