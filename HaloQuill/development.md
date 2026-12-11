# 开发指南

## 获取源码

```bash
git clone https://github.com/sunny-335/HaloQuill.git
cd HaloQuill
npm ci
```

前端开发使用 Node.js 22+；需要运行数据服务时使用 Node.js 24+。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run serve` | 启动 Node 数据服务 |
| `npm run typecheck` | 执行 `vue-tsc` 类型检查 |
| `npm run test` | 运行 Vitest 单元测试 |
| `npm run build` | 类型检查并构建生产产物 |
| `npm run preview` | 本地预览生产构建 |

开发代理与环境变量配置见 [源码部署](/deployment/source)。

## 目录结构

```text
server/index.mjs          # 静态文件、账号数据、AI 代理与推送服务
src/
├─ assets/                # 全局样式与示例内容
├─ components/            # 编辑器工具、附件库、AI 与设置组件
├─ editor/                # Tiptap 扩展与媒体块
├─ lib/                   # Halo API、加密、同步、上传与推送
├─ stores/                # Pinia 状态管理
├─ sw.ts                  # Service Worker、缓存与系统通知
└─ views/                 # 页面
```

## 修改与验证

提交改动前至少运行：

```bash
npm run typecheck
npm run test
npm run build
```

涉及数据服务时，还应启动独立测试数据目录，验证账号、同步、AI 或推送接口；不要把测试凭据写入源码或提交到仓库。

### PWA 与推送开发

开发模式下 Service Worker 与生产构建行为不同。验证安装、缓存和 Web Push 时，请使用生产构建和 HTTPS 环境。

推送状态按设备端点独立管理，修改相关代码时应覆盖：多设备开启、单设备退订、端点轮换、前后台通知和无效订阅清理。

## 文档开发

文档中心首页源码位于 `sunny-335/docs` 仓库根目录的 `index.html`，展示当前可用的项目文档入口。

HaloQuill 文档源码位于同一仓库的 `HaloQuill/` 目录，使用 VitePress，访问基础路径为 `/HaloQuill/`：

```bash
git clone https://github.com/sunny-335/docs.git
cd docs/HaloQuill
npm ci
npm run docs:dev
```

构建与本地预览：

```bash
npm run docs:build
npm run docs:preview
```

## 文档自动发布

`.github/workflows/haloquill-docs.yml` 在以下情况触发：

- `main` 分支中的根目录 `index.html`、`HaloQuill/**`、`WarmIsland/**`、`comment-ai-autopilot/**` 或工作流文件发生变化。
- 在 GitHub Actions 中手动运行工作流。

执行流程：

```text
main 分支文档源码
  → 分别安装依赖并构建 HaloQuill、WarmIsland 与 AI 回评文档
  → 合并根目录首页与各项目构建产物
  → dist/index.html
  → dist/HaloQuill/
  → dist/WarmIsland/
  → dist/comment-ai-autopilot/
```

发布步骤使用 `keep_files`，更新首页与 `HaloQuill/` 产物的同时，保留 `dist` 分支中其他项目的文档。

## 反馈问题

提交 Issue 时建议附上：HaloQuill 版本、Halo 版本、部署方式、浏览器与系统、复现步骤，以及移除敏感信息后的日志或截图。

- [HaloQuill Issues](https://github.com/sunny-335/HaloQuill/issues)
- [文档仓库](https://github.com/sunny-335/docs)
