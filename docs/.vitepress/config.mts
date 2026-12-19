import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'MSS54 Wiki',
  description: 'BMW MSS52 / MSS54 / MSS54HP (S62, S54, M3 CSL) DME: memory layout, file formats, checksums, DS2 programming',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  head: [['meta', { name: 'theme-color', content: '#1c6ef2' }]],
  themeConfig: {
    nav: [
      { text: 'Layout', link: '/layout/memory-map' },
      { text: 'Checksums', link: '/layout/checksums' },
      { text: 'DS2', link: '/communication/ds2' },
      { text: 'PROBE', link: '/tools/probe' },
    ],
    sidebar: [
      { text: 'ECU', items: [{ text: 'Variants', link: '/variants' }, { text: 'MSS52 (S62)', link: '/mss52' }] },
      {
        text: 'Binary layout',
        items: [
          { text: 'Memory map', link: '/layout/memory-map' },
          { text: 'File formats', link: '/layout/file-formats' },
          { text: 'Checksums', link: '/layout/checksums' },
        ],
      },
      {
        text: 'Communication',
        items: [
          { text: 'DS2 telegrams', link: '/communication/ds2' },
          { text: 'Programming sequence', link: '/communication/programming' },
        ],
      },
      { text: 'Tools', items: [{ text: 'Reading and flashing with PROBE', link: '/tools/probe' }] },
      {
        text: 'About',
        items: [
          { text: 'Open questions', link: '/about/open-questions' },
          { text: 'Credits', link: '/about/credits' },
        ],
      },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/emdzej/mss54-wiki' }],
    search: { provider: 'local' },
    editLink: { pattern: 'https://github.com/emdzej/mss54-wiki/edit/main/docs/:path' },
    footer: {
      message: 'Not affiliated with BMW or Siemens.',
      copyright: 'Designed and built in Poland by <a href="https://emdzej.pl">Michał Jaskólski</a>',
    },
  },
})
