import { defineConfig } from 'vitepress'

const base = process.env.DOCS_BASE || '/HaloQuill/'

const guideSidebar = [
  {
    text: '开始使用',
    items: [
      { text: '项目介绍', link: '/guide/introduction' },
      { text: '快速上手', link: '/guide/getting-started' },
    ],
  },
  {
    text: '功能指南',
    items: [
      { text: '写作与发布', link: '/guide/writing' },
      { text: '编辑器插件', link: '/guide/editor-plugins' },
      { text: '文章组件参考', link: '/guide/content-widgets' },
      { text: '内容与评论管理', link: '/guide/content-management' },
      { text: 'AI 助手', link: '/guide/ai-assistant' },
      { text: 'PWA 与消息推送', link: '/guide/pwa' },
      { text: '同步、隐私与安全', link: '/guide/sync-security' },
    ],
  },
]

export default defineConfig({
  lang: 'zh-CN',
  title: 'HaloQuill',
  titleTemplate: ':title | HaloQuill 文档',
  description: 'HaloQuill — 为 Halo 打造的一站式写作与发布工作台',
  base,
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#0f766e' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'HaloQuill 项目文档' }],
    ['meta', { property: 'og:description', content: '写作、排版、媒体、发布与评论管理，一次完成。' }],
  ],
  markdown: {
    lineNumbers: true,
  },
  themeConfig: {
    logo: `${base}logo.svg`,
    siteTitle: 'HaloQuill',
    nav: [
      { text: '使用指南', link: '/guide/introduction', activeMatch: '/guide/' },
      { text: '部署', link: '/deployment/docker', activeMatch: '/deployment/' },
      { text: '开发', link: '/development' },
      { text: '常见问题', link: '/faq' },
      {
        text: '相关链接',
        items: [
          { text: '项目仓库', link: 'https://github.com/sunny-335/HaloQuill' },
          { text: '问题反馈', link: 'https://github.com/sunny-335/HaloQuill/issues' },
          { text: 'Halo 官网', link: 'https://halo.run' },
        ],
      },
    ],
    sidebar: {
      '/guide/': guideSidebar,
      '/deployment/': [
        {
          text: '部署指南',
          items: [
            { text: 'Docker 部署', link: '/deployment/docker' },
            { text: '源码部署与环境变量', link: '/deployment/source' },
          ],
        },
      ],
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/sunny-335/HaloQuill' },
    ],
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档',
              },
              modal: {
                noResultsText: '未找到相关结果',
                resetButtonTitle: '清除查询条件',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                  closeText: '关闭',
                },
              },
            },
          },
        },
      },
    },
    outline: {
      label: '本页目录',
      level: [2, 3],
    },
    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
    lastUpdated: {
      text: '最后更新于',
    },
    editLink: {
      pattern: 'https://github.com/sunny-335/docs/edit/main/HaloQuill/:path',
      text: '在 GitHub 上编辑此页',
    },
    footer: {
      message: '基于 GPL-3.0 许可证发布',
      copyright: 'Copyright © 2026 HaloQuill',
    },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '文档目录',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
  },
})
