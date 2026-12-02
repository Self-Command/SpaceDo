# SpaceDo SEO / Site Icon Audit

日期：2026-12-02  
范围：站点 metadata、icon/favicon、manifest、OG/Twitter、canonical/hreflang、robots、sitemap、JSON-LD、页面级 SEO、后台 Page Text/Site SEO 控制。  
结论：当前站点 SEO 基础可用，但**不是完整后台可控**；icon/PWA 和页面级 SEO 有明显缺口。

## 实测证据

生产域名 `https://dev.spacedo.org`：

- `<head>` 有 canonical、hreflang、OG、Twitter、`icon.svg`、`apple-touch-icon`。
- `<head>` **没有** `<link rel="manifest">`；`manifest.webmanifest` 虽然返回 200，但浏览器不会自动发现。
- `/favicon.ico` 返回 **404**。
- `/manifest.webmanifest` 返回 200，Content-Type 正确，包含 192/512/maskable icon。
- `/robots.txt`、`/sitemap.xml` 返回 200。
- sitemap 的 `<xhtml:link hreflang="...">` 是相对路径（如 `/en/blog`），不是绝对 URL；不符合 sitemap hreflang 的最佳实践。
- 首页 title/description/canonical 正常；博客标题出现 `博客 – BY9700 – SpaceDo`，存在重复品牌/名称风险。
- `public/brand/icon.svg`、`icon-192.png`、`icon-512.png`、`maskable-512.png`、`og.png` 均存在且尺寸正确；`og.png` 为 1200×630。
- `.env.local` 中 `NEXT_PUBLIC_APP_URL=https://www.spacedo.org`，而当前部署域名是 `https://dev.spacedo.org`；CI 部署环境配置为 `dev.spacedo.org`，生产实测 canonical 正确，但本地/预览构建容易生成错误 canonical/OG 链接。

## 后台可控性矩阵

| SEO 项 | 当前来源 | 后台可改 | 结论 |
| --- | --- | --- | --- |
| Site title | `src/i18n/messages/{zh,en}/metadata.json` | 否 | 缺口 |
| Site description | 同上 | 否 | 缺口 |
| Site keywords | 同上 | 否 | 缺口 |
| Site URL / canonical host | `NEXT_PUBLIC_APP_URL` | 否（env） | 需部署配置，后台不可变 |
| OG image | 动态 `/og/simple`；`public/brand/og.png` 未用于 metadata | 否 | 缺口 |
| OG/Twitter title/description | page metadata + static copy | 仅部分页面 | 覆盖不完整 |
| Site icon / favicon | `public/brand/icon.*` 静态文件 | 否 | 缺口 |
| Apple touch icon | `/brand/icon-192.png` | 否 | 尺寸不是 Apple 推荐的 180 |
| Manifest name/short/description | `site_settings.site_seo` | 是 | 已接 |
| Manifest icons/theme/background/lang | `src/app/manifest.webmanifest/route.ts` | 否 | 缺口 |
| Manifest discovery | 无 `metadata.manifest` / `<link rel=manifest>` | 否 | **P0** |
| Page title/description（home/blog/bookmarks/blogPost/notFound） | `seo_page` DB + defaults | 是 | 已接 |
| Page title/description（craft/insights/testimonials/timeline/blocks/components/stats/chat/sponsors） | static metadata / page-specific code | 否 | **P1** |
| 404 page text | `SEO_PAGES` 有 `notFound` 模板，但 `not-found.tsx` 未读取 | 否（实际未接） | **P1** |
| JSON-LD WebSite/Person | `src/config/json-ld.ts` + static USER/SOCIAL_LINKS | 否 | 缺口 |
| Social sameAs | static `SOCIAL_LINKS` | 否（社交链接 DB 未用于 JSON-LD） | **P1** |
| robots/noindex | `SITE_NOINDEX` env | 否 | 缺口 |
| sitemap hreflang | `src/app/sitemap.ts` | 否 | 相对 URL，**P1** |
| sitemap 内容开关 | static `FEATURES` / static registry | 否 | 与后台 Feature Flags 断裂 |
| 站点 logo/brand/OG 文案 | `src/config/brand.ts`、`src/app/[locale]/og/simple/route.tsx` 硬编码 | 否 | 缺口 |

## P0：会导致收录/PWA/分享明显错误

### P0-1 Manifest 没有被页面发现

现状：`/manifest.webmanifest` 路由存在且返回 200，但 `getSiteMetadata()` 没有 `manifest` 字段，生产 `<head>` 也没有 `<link rel="manifest">`。  
影响：浏览器无法可靠发现 PWA manifest，安装提示/PWA 能力失效。  
证据：`src/i18n/metadata.ts:48-90`、`src/app/manifest.webmanifest/route.ts:7-50`，生产 `<head>` 实测无 manifest link。

### P0-2 favicon 404

现状：`/favicon.ico` 返回 404；`metadata.icons` 只声明 SVG 和 192px Apple icon。  
影响：部分浏览器、RSS/社交抓取器、旧设备和第三方工具仍会请求 `/favicon.ico`，出现 404；品牌图标显示不稳定。  
证据：生产 HTTP 实测 404；`src/i18n/metadata.ts:83-94`。

### P0-3 站点级 SEO 文案不受后台控制

现状：站点 title/description/keywords 来自静态 `src/i18n/messages/{zh,en}/metadata.json`；后台 Page Text 只包含 home/blog/bookmarks 等页面模板，不包含 site-level title/description/keywords/OG 图/icon。  
影响：管理员无法通过后台改站点搜索标题、描述、关键词、分享图、favicon。  
证据：`src/i18n/metadata.ts:28-41`、`src/i18n/metadata.ts:48-90`、`src/features/page-text/lib/pages.ts:95-147`。

### P0-4 大部分公开页面没有 Page Text 覆盖

现状：`SEO_PAGES` 只有 `home`、`blog`、`blogPost`、`bookmarks`、`notFound`。`craft`、`insights`、`testimonials`、`timeline`、`blocks`、`components`、`components/showcase`、`stats`、`chat`、`sponsors` 仍使用静态 metadata 或页面内硬编码。  
影响：这些页面的 title/description/OG 文案不能从后台统一管理；与“后台即代码配置”目标冲突。  
证据：`src/features/page-text/lib/pages.ts:95-147`、`src/i18n/metadata.ts:24-34`、各页面 `generateMetadata`。

## P1：影响收录质量、分享卡片和双语一致性

### P1-1 sitemap hreflang 使用相对 URL

现状：sitemap 的 `<loc>` 是绝对 URL，但 `<xhtml:link href>` 输出 `/`、`/en`、`/zh` 等相对路径。  
影响：部分搜索引擎无法正确解析 sitemap 的 hreflang 关联；与页面 `<head>` 中的绝对 alternates 不一致。  
证据：生产 sitemap 实测；`src/app/sitemap.ts:78-94`、`src/i18n/metadata.ts:24-30`。

### P1-2 sitemap/Feature Flags/Registry 不同源

现状：sitemap 使用静态 `FEATURES` 和静态 registry 条目；后台关闭 feature、隐藏 block/component 后 sitemap 仍可能包含旧 URL。  
影响：收录已关闭/已隐藏页面，产生软 404、重复内容和错误站点结构。  
证据：`src/app/sitemap.ts:18-73`、`src/config/features.ts`、`src/features/content/registry-content.ts`。

### P1-3 JSON-LD 不是后台数据源

现状：`personJsonLd` 使用静态 `USER` 和 `SOCIAL_LINKS`；`getWebSiteJsonLd` 使用静态 `getMetadataCopy("home")`；后台 Profile/Social Links/Page Text 修改不会进入 JSON-LD。  
影响：Google Knowledge Graph、同一实体识别和 social `sameAs` 可能与页面内容不一致。  
证据：`src/config/json-ld.ts:14-39`、`src/app/[locale]/layout.tsx:18-30`。

### P1-4 Admin 可配置 Profile OG image/keywords 但 SEO 不读取

现状：Profile 后台可以上传 `ogImageId`、维护 `keywords`，但站点 metadata 使用静态 `metadata.json` 和动态 `/og/simple`，没有读取 `profile.ogImageUrl` / `profile.keywords`。  
影响：管理员在 Profile 保存 SEO 资产后看不到公开分享卡片变化。  
证据：`src/features/admin/profile/profile-form.tsx:137-190`、`src/features/portfolio/data/queries.ts:69-91`、`src/i18n/metadata.ts:48-90`。

### P1-5 OG 卡片模板品牌/域名硬编码

现状：`/og/simple` 使用硬编码 `dev.spacedo.org`、`SPACEDO`、`SPACEDO · 30°`；后台无法设置站点域名、品牌名和 OG 页脚。  
影响：换域名/品牌后分享图仍显示旧信息；多环境预览图片会串品牌。  
证据：`src/app/[locale]/og/simple/route.tsx:99`、`:136`、`:186-187`。

### P1-6 404/page-text 存在但未接线

现状：`SEO_PAGES` 定义了 `notFound`，后台 Page Text 可以编辑，但 `src/app/[locale]/not-found.tsx` 的 metadata 仍从 `errors` 读取，未调用 `getPublicPageText("notFound")`。  
影响：管理员编辑的 404 title 不会生效。  
证据：`src/features/page-text/lib/pages.ts:136-145`、`src/app/[locale]/not-found.tsx:9-19`。

## P2：体验/兼容性/运维缺口

- `apple-touch-icon` 使用 192×192，建议补 180×180。
- 只有 SVG icon，没有 16/32/48 PNG 和 `.ico` 兜底。
- manifest 缺少 `theme_color`、`background_color`、`lang`、`dir`、`categories`、`shortcuts`、`screenshots`。
- 根 metadata 没有 `applicationName`、`appleWebApp`、`twitter:site`/`creator`。
- 博客页面 title 出现 `博客 – BY9700 – SpaceDo`，可能重复品牌。
- `robots/noindex` 只能由 `SITE_NOINDEX` env 控制，后台没有开关，也没有页面级 noindex 管理。
- `public/brand/og.png` 存在但未被 metadata 使用，动态 OG 失败时没有静态 fallback。
- 本地 `.env.local` 的 `NEXT_PUBLIC_APP_URL` 是 `https://www.spacedo.org`，当前部署是 `https://dev.spacedo.org`；生产 CI 正确，但本地/预览构建会生成错误 canonical/OG。
- `siteSeo` manifest 文本只读取 `zh` 的 `getSiteSeo("zh")`，全局 manifest 没有 locale 选择策略说明。

## 建议的后台模型

新增/扩展一个统一的 SEO 设置区，至少包含：

- `siteTitleZh/siteTitleEn`
- `siteDescriptionZh/siteDescriptionEn`
- `siteKeywordsZh/siteKeywordsEn`
- `siteUrl`（或明确只允许部署 env）
- `faviconMediaId`、`icon192MediaId`、`icon512MediaId`、`maskableMediaId`、`appleTouchMediaId`
- `ogImageMediaId`、`ogFallbackMediaId`
- `manifestThemeColor`、`manifestBackgroundColor`、`manifestLang`
- `robotsNoindex`、`sitemapEnabled`
- JSON-LD 使用的 profile/social 数据来源说明

后台应显示当前来源（DB / static / env / missing）和公开 URL 预览；不能只显示一个保存成功的 toast。

## 实施优先级

1. **P0**：补 `metadata.manifest`、`favicon.ico`/PNG icons、站点级 title/description/keywords 后台表单、全公开页面 Page Text 覆盖。
2. **P1**：sitemap hreflang 绝对 URL、Feature Flags/Registry 同源、JSON-LD 改读 DB、Profile OG/keywords 接线、OG 模板品牌/域名后台化、404 接线。
3. **P2**：Apple/PNG 图标套件、manifest 完整字段、noindex 后台化、静态 OG fallback、title 去重、CI/local URL 校验。

## 验收标准

- 生产 `<head>` 同时包含有效 favicon、manifest、canonical、绝对 hreflang、OG/Twitter。
- `/favicon.ico`、manifest、icon 192/512/maskable、apple-touch-icon 均 200。
- 后台修改 site title/description/keywords/OG/icon 后，公开 head 和 manifest 立即一致。
- sitemap 所有 hreflang 都是绝对 URL，并排除关闭/隐藏内容。
- JSON-LD 中 person/site/sameAs 与后台 Profile/Social Links 一致。
- 所有公开页面都有 Page Text 覆盖或明确“不可覆盖”的来源。
- `check-types`、`i18n:check`、`vitest`、`build` 通过。

