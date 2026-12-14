# NY 文档中心

集中维护多个项目的使用指南、部署说明与开发文档。文档中心首页为静态 HTML，各项目文档使用 VitePress 构建，并通过 GitHub Actions 自动发布到 `dist` 分支。

在线访问：[NY 文档中心](https://docs.nxxy335.top/)

## 项目文档

| 项目 | 文档源码 | 访问路径 | 内容 |
| --- | --- | --- | --- |
| HaloQuill | [`HaloQuill/`](HaloQuill/) | `/HaloQuill/` | 轻量级 Halo 写作应用的安装、使用、部署与开发指南 |
| WarmIsland 暖屿 | [`WarmIsland/`](WarmIsland/) | `/WarmIsland/` | Halo 博客主题的安装、配置、页面集成与常见问题 |
| AI 回评 | [`comment-ai-autopilot/`](comment-ai-autopilot/) | `/comment-ai-autopilot/` | Halo 智能评论回复插件的部署、配置与使用说明 |
| 瞬旅 FlashTrip | [`FlashTrip/`](FlashTrip/) | `/FlashTrip/` | AI 旅行规划应用的部署、功能指南、设置说明与离线使用 |

## 仓库结构

```text
.
├─ index.html                    # NY 文档中心首页
├─ HaloQuill/                    # HaloQuill VitePress 项目
├─ WarmIsland/                   # WarmIsland VitePress 项目
├─ comment-ai-autopilot/         # AI 回评 VitePress 项目
├─ FlashTrip/                    # 瞬旅 FlashTrip VitePress 项目
└─ .github/workflows/
   └─ haloquill-docs.yml         # 自动构建与发布工作流
```

各项目均包含独立的 `package.json`、锁文件和 `.vitepress/config` 配置。

## 本地预览

环境要求：Node.js 22 或更高版本。

进入需要维护的项目目录，安装锁定依赖并启动开发服务器：

```bash
cd HaloQuill
npm ci
npm run docs:dev
```

WarmIsland、AI 回评和瞬旅 FlashTrip 文档使用相同命令，只需将目录替换为 `WarmIsland`、`comment-ai-autopilot` 或 `FlashTrip`。

构建静态站点：

```bash
npm run docs:build
```

构建产物位于对应项目的 `.vitepress/dist/`，该目录已被 Git 忽略。

## 维护文档

1. 在对应项目目录中新增或编辑 Markdown 文件。
2. 如需调整导航或侧边栏，修改该项目的 `.vitepress/config.mts` 或 `.vitepress/config.ts`。
3. 本地运行 `npm run docs:build`，确认没有构建错误或死链。
4. 将源码变更提交到 `main` 分支。

项目访问路径由 VitePress 的 `base` 配置决定，新增项目时应确保目录名、`base`、首页链接和 CI 发布目录保持一致。

## 自动构建与发布

当 `main` 分支中的首页、任一项目文档或工作流发生变化时，GitHub Actions 会：

1. 使用 Node.js 22 和 `npm ci` 安装四个项目的锁定依赖。
2. 分别运行 `npm run docs:build`。
3. 汇总根目录首页和各项目构建产物。
4. 将结果发布到 `dist` 分支。

发布后的结构：

```text
dist/
├─ index.html
├─ HaloQuill/
├─ WarmIsland/
├─ comment-ai-autopilot/
└─ FlashTrip/
```

工作流使用 `keep_files` 保留 `dist` 分支中未参与本次构建的其他内容，也支持在 Actions 页面手动触发。
