export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  routeRules: {
    // Публичные страницы рендерятся SSR-first для SEO и быстрого FCP
    '/': { ssr: true },
    '/faq': { ssr: true },
    '/help': { ssr: true },
    '/articles/**': { ssr: true },
    // Закрытый кабинет работает как SPA без лишних затрат на SSR
    '/dashboard': { ssr: false },
    '/requests/**': { ssr: false },
    '/admin/**': { ssr: false },
    '/profile': { ssr: false }
  }
})
