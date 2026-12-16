# 项目介绍

HaloQuill 是为 [Halo](https://halo.run) 打造的一站式写作与发布工作台。它不是一个主题，也不替代 Halo 后台，而是通过 Halo Console API 提供更专注、更适合移动设备的内容生产体验。

## 能做什么

| 模块 | 能力 |
| --- | --- |
| 编辑器 | H1–H6、行内样式、颜色、高亮、对齐、表格、代码块、任务列表、查找替换与标题目录 |
| 媒体内容 | 图片、音频、视频、图片集与嵌入网页；支持粘贴上传、尺寸与对齐设置 |
| Halo 插件 | 超链接卡片、文章组件（提示框、聊天、任务清单等）与 KMath 公式；自动检测插件启用状态 |
| 文章发布 | Slug、封面、摘要、分类、标签、可见范围、置顶、评论开关、发布时间与定时发布 |
| 草稿 | IndexedDB 本地保存、跨设备加密同步、推送至 Halo、拉取远端草稿与回收站 |
| 内容管理 | 分类、标签、附件库、瞬间和评论管理 |
| AI 助手 | 续写、扩写、选文/全文润色、人性化改写与多风格标题生成 |
| PWA | 桌面或主屏幕安装、静态资源离线缓存、新评论系统通知 |
| 云同步 | 账号配置和草稿以密文同步，换设备后可继续工作 |

## 技术架构

```text
浏览器 / PWA
├─ Vue 3 + Tiptap：写作与管理界面
├─ IndexedDB：本机草稿和离线数据
├─ Service Worker：资源缓存与 Web Push
├─ /halo-api：由网关转发至 Halo
└─ /app-api：HaloQuill 数据服务
   ├─ 账号配置与草稿密文
   ├─ AI 请求代理
   ├─ 评论轮询与消息推送
   └─ SQLite 数据库
```

- 前端：Vue 3、TypeScript、Vite、Pinia、Vant 4、Tailwind CSS。
- 编辑器：Tiptap 2（ProseMirror）。
- 本地数据：Dexie.js（IndexedDB）。
- PWA：vite-plugin-pwa 与 Workbox。
- 数据服务：Node.js 24+、内置 `node:sqlite`、Web Push。

## 环境要求

- Halo **2.27 或更高版本**，Console API 为 `v1alpha1`。
- 用于登录的 Halo 账号，以及具备相应内容权限的个人访问令牌（PAT）。
- 现代浏览器。离线推送还要求浏览器支持 Service Worker、Push API 与 Notification API。
- 源码运行数据服务时使用 **Node.js 24+**；仅构建前端可使用 Node.js 22+。

## 使用边界

- HaloQuill 不提供主题预览或主题开发能力。
- 数据服务不可用时，仍可使用本地模式，但跨设备同步、AI 服务端代理和离线推送不可用。
- PWA 的离线缓存不等于完整的离线发布：向 Halo 发布、上传附件和同步数据仍需要网络。
