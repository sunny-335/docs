# 开发指南

本页面向希望本地运行、二次开发或排查问题的开发者，介绍项目结构、编辑器与 Halo 插件适配机制、本地开发流程和构建发布方式。使用说明请先阅读[写作与发布](/guide/writing)。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端框架 | Vue 3、TypeScript、Vite |
| 状态与路由 | Pinia、Vue Router |
| UI 与样式 | Vant 4、Tailwind CSS、lucide-vue-next |
| 编辑器 | Tiptap 2（ProseMirror） |
| 本地数据 | Dexie.js（IndexedDB） |
| 内容转换 | marked、Turndown、KaTeX |
| PWA | vite-plugin-pwa、Workbox、Web Push |
| 数据服务 | Node.js、`node:sqlite`、Web Push |

## 环境要求

- Node.js 22+ 构建前端；运行数据服务使用 Node.js 24+。
- Halo 2.27 或更高版本，Console API 为 `v1alpha1`。
- 现代浏览器；验证 PWA、Service Worker 和推送时需要 HTTPS。

## 获取源码与启动

```bash
git clone https://github.com/sunny-335/HaloQuill.git
cd HaloQuill
npm ci
```

### 启动前端

```bash
npm run dev
```

开发服务器默认监听 `5173` 端口。Halo API 通过 `/halo-api` 前缀代理到真实站点，需要在启动时指定地址：

```bash
# PowerShell
$env:HALO_PROXY_TARGET="https://blog.example.com"; npm run dev

# Bash
HALO_PROXY_TARGET=https://blog.example.com npm run dev
```

未设置 `HALO_PROXY_TARGET` 时不会启用 `/halo-api` 代理。`/app-api` 默认代理到本机 `127.0.0.1:8787` 的数据服务。

### 启动数据服务

```bash
npm run serve
```

数据服务提供账号配置与草稿同步、AI 请求代理、评论轮询和 Web Push。完整环境变量见[源码部署与环境变量](/deployment/source#环境变量)。

### 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run serve` | 启动 Node 数据服务 |
| `npm run typecheck` | 执行 `vue-tsc` 类型检查 |
| `npm run test` | 运行 Vitest 单元测试 |
| `npm run build` | 类型检查并构建生产产物 |
| `npm run preview` | 本地预览生产构建 |

## 项目结构

```text
server/index.mjs             # 静态文件、账号数据、AI 代理与推送服务
src/
├─ main.ts                   # 应用入口、PWA 更新启动
├─ App.vue                   # 全局布局、登录态恢复、通知与更新提示
├─ sw.ts                     # Service Worker：预缓存、推送与通知点击
├─ assets/
│  ├─ main.css               # Tailwind、全局样式与暗色主题
│  └─ content-widgets.css    # 文章组件预览样式
├─ components/               # 编辑器、附件、设置与业务组件
│  ├─ EditorToolbar.vue      # 顶部/移动端工具栏与插入菜单
│  ├─ EditorBubbleToolbar.vue
│  ├─ ContentWidgetPicker.vue / ContentWidgetEditor.vue
│  ├─ FormulaDialog.vue / HyperlinkCardDialog.vue
│  ├─ AttachmentLibrary.vue  # 按需加载
│  └─ ...
├─ editor/                   # Tiptap 扩展与节点视图
│  ├─ contentWidgetCatalog.ts    # 文章组件元数据与配置字段
│  ├─ contentWidgets.ts          # 文章组件节点解析/渲染
│  ├─ contentWidgetItems.ts      # 子项列表解析与序列化
│  ├─ contentWidgetPreview.ts    # 编辑区预览 HTML
│  ├─ chatBatch.ts               # 聊天批量编辑文本解析/回填
│  ├─ hyperlinkCards.ts / math.ts
│  ├─ ImageBlock.ts / MediaBlocks.ts / typography.ts
│  ├─ codeBlock.ts / headings.ts / markdown 相关扩展
│  └─ *.spec.ts                  # 编辑器往返与序列化测试
├─ lib/
│  ├─ halo.ts                # Halo API 请求、错误与重试
│  ├─ haloPlugins.ts         # 插件检测、缓存与失败降级
│  ├─ appUpdate.ts           # 新版本检测与自动刷新
│  ├─ uploader.ts / uploadState.ts
│  ├─ markdown.ts / headings.ts / shortcuts.ts
│  ├─ accountSync.ts / crypto.ts / sessionKeys.ts
│  ├─ ai.ts / push.ts / comments.ts
│  └─ ...
├─ stores/                   # Pinia：auth、drafts、settings、theme 等
├─ db/index.ts               # Dexie 草稿与快照
├─ router/                   # 路由表与登录守卫
├─ types/index.ts            # 共享类型与编辑器命令
└─ views/                    # 首页、编辑器、草稿、附件、评论、设置等页面
```

## 启动与数据流

1. `main.ts` 创建 Vue、Pinia 和路由，并启动 `setupAppUpdate()`。
2. `App.vue` 在挂载后恢复登录态；设置页和编辑器通过 `stores/settings.ts` 读取站点与令牌。
3. 页面通过 `lib/halo.ts` 访问 `/halo-api`，请求会携带 PAT 并在网络错误时按方法重试（`POST` 不自动重试，避免重复创建）。
4. 草稿先写入 IndexedDB；同步、预览和发布时才写入 Halo。
5. 数据服务可用时，`lib/accountSync.ts` 负责配置与草稿的加密同步；不可用时自动退化为本地模式。

## 编辑器架构

编辑器核心位于 `src/views/EditorView.vue`，Tiptap 扩展集中在 `src/editor/`。

### 扩展组成

- `StarterKit`：段落、标题、列表、引用、代码块等基础节点。
- `ImageBlock`、`MediaBlocks`、`GalleryBlockNode`：图片、音视频、图集与嵌入网页。
- `typography.ts`：字号、行高、颜色等文本样式。
- `hyperlinkCards.ts`：超链接卡片块级与行内节点。
- `math.ts`：行内与块级公式节点及输入规则。
- `contentWidgets.ts`：文章组件的块级与行内节点。
- `codeBlock.ts`、`headings.ts`：代码语言、标题锚点与导出处理。
- `searchReplace.ts`、`tableSelection.ts`、`pasteImageUpload.ts`：查找替换、表格框选与粘贴上传。

### 自定义节点模式

插件类节点通常遵循同一套模式：

1. 用 `parseHTML` 识别插件输出的标签和属性，并保留未知属性与内部 HTML。
2. 用 `renderHTML` 通过 `document.createElement` 重建原始标签，保证保存回正文时不丢失结构。
3. 用 Vue NodeView 渲染编辑区界面，并通过 `storage.openEditor(position)` 打开配置弹窗。
4. `EditorView.vue` 注册 `storage` 回调，用 `updateNodeAt` / `deleteNodeAt` 按位置修改原子节点。
5. 对于列表类内容，额外用 `contentWidgetItems.ts` 做子项解析与序列化；无法识别时退回原始 HTML 编辑。

### 编辑区状态

`EditorView.vue` 维护：

- `toolbarState`：当前选区对应的格式状态，供工具栏高亮。
- 斜杠菜单状态与过滤后的菜单项。
- 公式、链接卡片、文章组件三个弹窗的草稿状态。
- 标题目录、字符数、空文档判断、上传进度与同步状态。

## Halo 插件适配机制

HaloQuill 对三个插件做了原生适配，统一原则是：**只负责编辑和保存标准标签，前台渲染交给插件**。

### 文章组件

- `contentWidgetCatalog.ts` 定义每个组件的标签、分类、默认属性、正文和可编辑字段；列表类组件额外定义 `list`（子标签、子项字段、默认值）。
- `contentWidgets.ts` 解析 `xhhao-com-*` 自定义元素，保存 `tag`、`attrs`、`html` 三个属性。
- `contentWidgetItems.ts` 负责列表子项的解析、创建、移动和序列化，并同步 `tabs` 等属性。
- `contentWidgetPreview.ts` 生成接近前台的预览 HTML，`assets/content-widgets.css` 提供明暗两套样式；预览前会清洗脚本、事件属性和不安全链接。
- `ContentWidgetPicker.vue` 负责选择组件，`ContentWidgetEditor.vue` 负责属性、正文、逐项编辑和聊天批量编辑。

新增一个组件时：

1. 在 `contentWidgetCatalog.ts` 增加定义（必要时增加 `list`）。
2. 在 `contentWidgetPreview.ts` 增加预览分支；没有分支时会使用通用结构。
3. 如需特殊交互，在 `contentWidgetItems.ts` 或编辑器组件中补充解析。
4. 在 `contentWidgetItems.spec.ts` 或相关测试中覆盖 HTML 往返。
5. 更新[文章组件参考](/guide/content-widgets)。

### 超链接卡片

- 支持 `<hyperlink-card>` 与 `<hyperlink-inline-card>`，保留 `href`、`target`、`theme` 等属性。
- 编辑区用 `HyperlinkCardNode.vue` 显示卡片预览，`HyperlinkCardDialog.vue` 负责编辑。
- 保存时仍然输出插件要求的标签，不转换成普通链接。

### KMath 公式

- 识别 `span[math-inline]`、`span.katex-inline`、`div[math-display]`、`div.katex-block`，LaTeX 源码保存在 `data-content` / `content` / annotation 中。
- 编辑区用 KaTeX 渲染预览，公式弹窗支持语法校验。
- `$...$` 与 `$$...$$` 输入规则在 KMath 未启用时会被禁用，避免生成前台无法渲染的节点。

### 插件检测与降级

`lib/haloPlugins.ts` 负责检测：

- 先请求 `/apis/plugin.api.halo.run/v1alpha1/plugins`，失败后回退 `/apis/api.console.halo.run/v1alpha1/plugins`。
- 按 `metadata.name`、`spec.pluginName`、`spec.displayName` 匹配 `content-widgets`、`hyperlink-card`、`kmath`。
- 仅当插件已启用且状态不是 `FAILED` / `STOPPED` 时视为可用。
- 结果按站点缓存在 `localStorage`：打开编辑器先套用缓存，超过 30 秒后台重新检测；缓存最长保留 24 小时。
- 检测失败时保留缓存；没有缓存时保持入口可见，优先保证离线写作不受影响。
- 入口隐藏覆盖斜杠菜单、工具栏插入项，并在插入函数中做兜底校验；已有文章中的插件节点仍可编辑。

调试检测逻辑时，可以清空 `localStorage` 中的 `haloquill-halo-plugins-v1`，或在单测中直接覆盖 `parseHaloPluginAvailability` 的输入。

## 数据、同步与上传

- `db/index.ts` 使用 Dexie 保存草稿、快照和编辑状态。
- `stores/drafts.ts` 负责草稿生命周期、远端推送与回收站。
- `lib/crypto.ts`、`lib/sessionKeys.ts`、`lib/accountSync.ts` 负责账号派生密钥和 AES-GCM 同步。
- `lib/uploader.ts` 使用 Uppy 上传附件；`lib/uploadState.ts` 记录进行中的上传，自动更新页面刷新会等待上传结束。
- `lib/ai.ts` 只负责客户端请求与协议，模型调用由 `server/index.mjs` 代理。
- `lib/push.ts` 管理订阅、设备列表与测试通知；`sw.ts` 处理推送展示与点击跳转。

## 样式约定

- 优先使用 Tailwind 原子类；复杂组件样式写在组件的 `<style scoped>` 中。
- 暗色主题通过全局样式与 CSS 变量切换，新增界面需要同时检查亮色和暗色。
- 文章组件预览样式集中在 `assets/content-widgets.css`，避免污染正文和其他页面。
- 移动端注意安全区、软键盘和横向滚动；工具栏按钮的 `pointerdown` 会阻止默认行为以保持编辑器焦点。

## 测试

```bash
npm run test        # 单次运行
npm run typecheck   # 类型检查
```

- 测试使用 Vitest，默认 Node 环境；需要 DOM 的文件在首行添加 `// @vitest-environment jsdom`。
- 部分 Node 环境没有 `localStorage`，测试中可用 `vi.stubGlobal` 提供内存实现。
- 重点测试位于 `src/editor/*.spec.ts`、`src/lib/*.spec.ts` 和 `src/stores/drafts.spec.ts`。
- 修改插件解析、Markdown 转换或草稿同步后，至少补充一个 HTML 往返或空内容场景的测试。

## 构建与发布

```bash
npm run build
npm run preview
```

构建会先执行 `vue-tsc -b`，再生成 `dist/` 和 `dist/sw.js`。

- 版本号来自 `package.json`，通过 `__APP_VERSION__` 注入前端，在设置页和更新提示中展示。
- PWA 使用 `injectManifest` 策略和自定义 `src/sw.ts`；`registerType` 为 `prompt`，由 `lib/appUpdate.ts` 接管更新。
- 新版本部署后，应用会在启动、定时、切回前台、窗口聚焦或恢复网络时检查更新；正在上传或输入时会延迟刷新，空闲后自动刷新页面。
- 静态部署需要 SPA 回退（例如 `try_files $uri $uri/ /index.html;`），并保留 `/halo-api` 与 `/app-api` 代理。
- PWA、Service Worker 和推送必须在 HTTPS 下验证，`localhost` 仅用于本地开发。

## 常见开发问题

### `/halo-api` 返回 HTML 或 404

检查 `HALO_PROXY_TARGET` 是否设置、反向代理是否剥离 `/halo-api` 前缀，以及请求是否被其他 `location` 规则抢先匹配。

### 插件入口没有出现

确认 Halo 中对应插件已启用；清空插件检测缓存后重新进入编辑器。若接口返回 401/403，检查 PAT 是否具备读取插件的权限。

### 修改 Service Worker 后仍加载旧页面

生产构建的 Service Worker 会缓存资源。开发调试可清理浏览器站点数据，或使用无痕窗口；验证更新流程时应部署两个版本并观察自动刷新。

### 类型检查通过但运行时样式异常

Tailwind 只能识别静态类名，动态拼接的类可能不会生成。请改用完整类名映射或写入组件样式。

### 数据服务接口不可用

确认 `npm run serve` 已启动并监听 `8787`，以及 Vite 的 `/app-api` 代理未被修改。数据服务不可用时应用会退化为本地模式。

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
