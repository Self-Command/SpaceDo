# SpaceDo

SpaceDo 是 BY9700 的个人作品集、写作空间和内容管理系统。站点以中文为默认语言，支持英文切换，并提供完整的 PostgreSQL 内容后台、Plate 富文本编辑器、AI 写作、媒体库、双语博客、SEO、RSS、Markdown 镜像和资源注册表。

- 生产站点：<https://dev.spacedo.org>
- 管理控制台：<https://dev.spacedo.org/console>
- 英文控制台：<https://dev.spacedo.org/en/console>
- 源码仓库：<https://github.com/Self-Command/SpaceDo>

## 功能

- 个人主页、项目、工作经历、教育经历、技术栈、收藏、时间线与社交链接
- 中英双语路由和 UI，默认中文
- PostgreSQL CMS，覆盖主页内容、博客、媒体、页面文案和站点设置
- 完整运营后台：推荐语、时间线、赞助、Craft、Blocks/Components 元数据、简历、统计、问答和 Site Control
- Plate 编辑器，支持 Markdown 快捷语法、斜杠命令、表格、媒体、评论和协作扩展
- assistant-ui AI 写作助手，支持流式对话、选区上下文、修改预览、人工确认、停止和重试
- 博客双语版本、草稿/发布状态、封面、置顶、Slug 和描述
- 媒体库、引用追踪、上传和 `/media/<key>` 文件服务
- SEO、OpenGraph、RSS、Sitemap、`llms.txt`、逐页 Markdown 输出和 vCard
- 明暗主题、命令面板、PWA manifest 和响应式布局

## 技术栈

- Next.js 16 App Router、React 19、TypeScript
- Tailwind CSS v4、shadcn/ui、Radix UI
- Plate 53.5、assistant-ui、Vercel AI SDK、Markdown、Slash、Autoformat
- Drizzle ORM、PostgreSQL
- Better Auth、GitHub OAuth
- Vercel AI SDK、OpenRouter
- Vitest、ESLint、pnpm、Bun

## 目录

```text
src/app/[locale]                 公开页面和中英文路由
src/app/[locale]/console         管理控制台页面
src/app/api/console              控制台专用 API
src/features/admin               后台领域逻辑和表单
src/features/content             数据库/静态内容适配层
src/features/media               媒体库和上传
src/registry                     Plate 编辑器与站点组件注册表
src/db                           Drizzle schema、迁移和种子
deploy/nginx                     Nginx 反代模板
deploy/systemd                   systemd 服务模板
.github/workflows/deploy.yml     GitHub Actions 构建和部署
```

## 环境要求

- Node.js 22 或更高版本
- pnpm 12
- PostgreSQL 17 或更高版本
- Bun，用于构建 shadcn registry

## 本地开发

```bash
pnpm install
cp .env.example .env.local
docker compose -f compose.dev.yaml up -d
pnpm db:migrate
pnpm db:seed
pnpm dev
```

本地地址：<http://localhost:3000>

常用命令：

```bash
pnpm dev
pnpm check-types
pnpm i18n:check
pnpm test:run
pnpm lint
pnpm build
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm db:verify
pnpm smoke:admin
```

## 环境变量

生产运行时变量保存在服务器的 `/etc/spacedo/spacedo.env`，不提交到仓库。

### 必填

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | PostgreSQL 连接串 |
| `BETTER_AUTH_URL` | 站点公网地址，生产为 `https://dev.spacedo.org` |
| `BETTER_AUTH_SECRET` | Better Auth 签名密钥，至少 32 字节 |
| `NEXT_PUBLIC_APP_URL` | 构建和分享链接使用的公网地址 |
| `ADMIN_GITHUB_USERNAME` | 允许登录控制台的 GitHub 用户名，逗号分隔 |
| `UPLOADS_DIR` | 媒体文件持久化目录 |

### 控制台登录

在 GitHub 创建 OAuth App：

<https://github.com/settings/developers>

回调地址：

```text
https://dev.spacedo.org/api/auth/callback/github
```

设置：

```dotenv
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
ADMIN_GITHUB_USERNAME=Self-Command,hualuo9700
```

`ADMIN_DEV_LOGIN=true` 只用于本地开发，并且开发登录路由只接受 localhost。

### AI 写作

```dotenv
OPENROUTER_API_KEY=
EDITOR_MODEL_OVERRIDE=
```

编辑器右下角的 AI 设置支持管理员填写任意 OpenAI-compatible
`API Endpoint / Base URL`、`API Key`，并通过接口的 `/models`
自动加载模型列表。管理员也可以到 `/console/ai-provider` 保存服务端默认
Endpoint、加密 API Key 和模型；编辑器配置作为当前会话覆盖。服务端仍支持
`OPENROUTER_API_KEY` 作为兜底。Key 不会写入源码或公开页面。

## 数据库

生成迁移：

```bash
pnpm db:generate
```

应用迁移和种子：

```bash
pnpm db:migrate
pnpm db:seed
```

备份与恢复：

```bash
pg_dump "$DATABASE_URL" -Fc -f spacedo.dump
pg_restore --clean --if-exists -d "$DATABASE_URL" spacedo.dump
```

## 生产部署

生产部署遵循以下约束：

- 构建、类型检查、i18n 检查和测试全部在 GitHub Actions 中执行
- 服务器不执行 `pnpm build`
- Actions 上传 Next standalone 产物到 `/var/www/spacedo/releases/<commit>`
- systemd 使用 `/var/www/spacedo/current` 软链接启动应用
- Nginx 反向代理到 `127.0.0.1:3400`

### GitHub Actions 配置

仓库 Variables：

| 名称 | 值 |
| --- | --- |
| `DEPLOY_HOST` | `217.217.197.188` |
| `DEPLOY_USER` | `root` |

仓库 Secrets：

| 名称 | 说明 |
| --- | --- |
| `SSH_PRIVATE_KEY` | 仅用于部署的 Ed25519 私钥 |
| `SSH_KNOWN_HOSTS` | 服务器 SSH host key |
| `PRODUCTION_DATABASE_URL` | Actions SSH 隧道中的生产数据库地址，使用 `127.0.0.1:15432` |

工作流：`.github/workflows/deploy.yml`

每次推送 `main` 或手动运行 workflow 时：

1. 安装依赖
2. 执行 `pnpm build`
3. 执行类型、i18n 和 Vitest 检查
4. 打包 `.next/standalone`
5. 通过 SSH 隧道执行数据库迁移和幂等种子
6. rsync 到服务器新 release 目录
7. 切换 `current` 软链接
8. 重启 `spacedo.service`
9. 验证本机和 HTTPS 控制台登录页

### 服务器初始化

以下步骤只在服务器初始化时执行一次，之后由 GitHub Actions 发布。

```bash
useradd --system --create-home --shell /usr/sbin/nologin spacedo
install -d -o spacedo -g spacedo /var/www/spacedo/releases
install -d -o spacedo -g spacedo /var/www/spacedo/shared/uploads
install -d -m 750 /etc/spacedo
```

创建运行环境：

```bash
cp deploy/spacedo.env.example /etc/spacedo/spacedo.env
chmod 640 /etc/spacedo/spacedo.env
openssl rand -base64 48
```

将生成值写入 `BETTER_AUTH_SECRET`，并设置数据库密码。

PostgreSQL：

```bash
sudo -u postgres psql
CREATE ROLE spacedo LOGIN PASSWORD '<strong-random-password>';
CREATE DATABASE spacedo OWNER spacedo;
\q
```

systemd：

```bash
cp deploy/systemd/spacedo.service /etc/systemd/system/spacedo.service
systemctl daemon-reload
systemctl enable spacedo
```

### Nginx

```bash
cp deploy/nginx/dev.spacedo.org.conf /etc/nginx/sites-available/dev.spacedo.org.conf
ln -sfn /etc/nginx/sites-available/dev.spacedo.org.conf /etc/nginx/sites-enabled/dev.spacedo.org.conf
nginx -t
systemctl reload nginx
```

首次签发证书：

```bash
certbot --nginx \
  -d dev.spacedo.org \
  -d dev.spacedo.org \
  --redirect \
  --agree-tos \
  --non-interactive
```

证书签发后，将 `dev.spacedo.org` 的 443 入口单独改为 301 到
`https://dev.spacedo.org`，保留 `www` 的反向代理。

### 运行与排障

```bash
systemctl status spacedo --no-pager
journalctl -u spacedo -n 200 --no-pager
curl -fsS http://127.0.0.1:3400/console/login
curl -fsS https://dev.spacedo.org/console/login
nginx -t
```

### 回滚

```bash
ls -1 /var/www/spacedo/releases
ln -sfn /var/www/spacedo/releases/<previous-commit> /var/www/spacedo/current
systemctl restart spacedo
```

## 安全

- `/console` 和 `/api/console/*` 不进入 sitemap、RSS 或 llms 输出
- 所有控制台写操作使用 `requireAdmin()`
- 生产环境禁用本地开发登录
- API Key、OAuth Secret 和数据库密码只在服务器环境文件中保存
- Nginx 和 systemd 配置位于 `deploy/`
- 上传文件位于持久化目录 `/var/www/spacedo/shared/uploads`

## 许可证与归属

项目基于 [chanhdai.com](https://github.com/ncdai/chanhdai.com) 的 MIT 代码起步，个人品牌、内容和视觉资产已替换。第三方归属见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) 和 [LICENSE](./LICENSE)。
