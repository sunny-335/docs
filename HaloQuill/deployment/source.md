# 源码部署与环境变量

## 环境要求

- 前端开发与构建：Node.js 22+。
- 数据服务：Node.js 24+，使用内置 `node:sqlite`。
- Halo 2.27+。

## 本地开发

```bash
git clone https://github.com/sunny-335/HaloQuill.git
cd HaloQuill
npm ci
```

分别启动前端和数据服务：

```bash
npm run dev
npm run serve
```

- Vite 开发服务器默认位于 `http://localhost:5173`，并监听所有网卡。
- 数据服务默认位于 `http://127.0.0.1:8787`。
- `vite.config.ts` 已配置 `/app-api` 代理。
- 本地调试 Halo API 时，可设置 `HALO_PROXY_TARGET` 为真实 Halo 地址，启用 `/halo-api` 代理。

```powershell
$env:HALO_PROXY_TARGET = 'https://blog.example.com'
npm run dev
```

## 生产构建

```bash
npm run typecheck
npm run test
npm run build
npm run serve
```

`npm run build` 会执行类型检查并将静态产物输出到 `dist/`。数据服务会托管静态文件和 `/app-api`；生产环境仍需由外层网关转发 `/halo-api`。

## 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | 源码运行 `8787`；Docker 内 `80` | 数据服务监听端口 |
| `HOST` | `0.0.0.0` | 数据服务监听地址 |
| `DATA_DIR` | 项目下 `data`；Docker 内 `/app/data` | SQLite、主密钥和推送密钥保存目录 |
| `DATA_KEY` | 自动生成 `secret.key` | base64 编码的 32 字节落盘主密钥，建议生产环境显式配置并备份 |
| `UNCONFIGURED_TTL_DAYS` | `30` | 未完成首次配置的账号保留天数 |
| `PUSH_VAPID_SUBJECT` | 内置本地 mailto 地址 | Web Push 发送方标识，必须是 `mailto:` 或 `https:` 地址 |
| `PUSH_POLL_INTERVAL_MS` | `60000` | 评论轮询间隔，最低 30000 毫秒 |
| `AI_PROXY_HOSTS` | 内置供应商域名列表 | 逗号分隔的 AI 代理允许域名，自定义供应商需要加入 |
| `HALO_PROXY_TARGET` | 空 | 仅用于 Vite 开发服务器的 Halo API 代理目标 |

生成符合 `DATA_KEY` 要求的密钥：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

::: danger 密钥备份
更换或丢失 `DATA_KEY` / `secret.key` 会导致已加密的历史数据无法恢复。请将密钥与数据库一起备份，并限制访问权限。
:::

## 静态服务与 SPA 回退

如果不使用内置 Node 服务托管前端，静态服务器需要把未知页面路径回退到 `index.html`，同时排除真实 API 路径。Nginx 示例：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

仅刷新页面出现 404，通常就是缺少 SPA 回退规则。

## 健康检查

```bash
curl http://127.0.0.1:8787/healthz
```

Docker 镜像内则使用容器端口 `80`。健康检查正常不代表 Halo 转发、对象存储或浏览器推送服务一定可用，部署后仍应验证完整流程。
