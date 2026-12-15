---
layout: home
title: HaloQuill
titleTemplate: false

hero:
  name: HaloQuill
  text: 为 Halo 而生的写作工作台
  tagline: 写作、排版、媒体、发布与评论管理，一次完成。移动端优先，离线也能安心创作。
  image:
    src: /logo.svg
    alt: HaloQuill
  actions:
    - theme: brand
      text: 快速上手
      link: /guide/getting-started
    - theme: alt
      text: 部署指南
      link: /deployment/docker
    - theme: alt
      text: GitHub
      link: https://github.com/sunny-335/HaloQuill

features:
  - title: 专注写作
    details: Tiptap 富文本编辑器、选中浮动工具条、斜杠命令、标题目录、查找替换，以及完整的文字与段落排版能力。
  - title: 原生内容管理
    details: 文章、草稿、分类、标签、附件、瞬间、友情链接与订阅未读统一管理，直接对接 Halo Console API。
  - title: AI 辅助创作
    details: 支持续写、选文与全文润色、人性化改写和标题生成，可接入多家 OpenAI 兼容模型服务。
  - title: 离线与多设备
    details: 草稿保存在本机 IndexedDB，配置与草稿可加密同步；安装为 PWA 后获得更接近原生应用的体验。
  - title: 评论消息推送
    details: 基于 Web Push 的新评论与回复提醒，每台设备独立订阅，支持设备管理与“自己的回复不提醒”。
  - title: 自托管与隐私
    details: 数据服务使用 SQLite，本地与落盘数据均经过加密，站点凭据不经过第三方服务。
---

## 从灵感，到正式发布

HaloQuill 把 Halo 后台中与创作有关的操作收拢到一个轻量工作台。你可以在本机保存草稿、完善排版，再推送到 Halo；也可以随时管理附件、分类、评论和瞬间。

::: tip 当前状态
HaloQuill 仍处于 Beta 阶段，目标环境为 **Halo 2.27+**。项目不提供主题预览，专注于内容生产与管理。
:::

## 选择你的入口

| 我想…… | 推荐阅读 |
| --- | --- |
| 第一次使用 HaloQuill | [快速上手](/guide/getting-started) |
| 在自己的服务器部署 | [Docker 部署](/deployment/docker) |
| 配置模型辅助写作 | [AI 助手](/guide/ai-assistant) |
| 安装应用并接收通知 | [PWA 与消息推送](/guide/pwa) |
| 了解数据保存与加密 | [同步、隐私与安全](/guide/sync-security) |
| 参与开发或本地调试 | [开发指南](/development) |
