<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b border-[#2E2B5F] bg-[#151332]/90 backdrop-blur sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <NuxtLink to="/" class="flex items-center gap-2.5 font-bold text-lg text-white">
          <span class="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#5668F7] to-[#D946EF] flex items-center justify-center text-sm font-bold">
            W
          </span>
          <span>WorkFlow</span>
        </NuxtLink>

        <nav aria-label="Публичная навигация" class="hidden sm:flex items-center gap-5 text-sm text-slate-300">
          <NuxtLink to="/" class="hover:text-white transition-colors" active-class="text-white font-medium">
            Главная
          </NuxtLink>
          <NuxtLink to="/help" class="hover:text-white transition-colors" active-class="text-white font-medium">
            Помощь
          </NuxtLink>
          <NuxtLink to="/articles" class="hover:text-white transition-colors" active-class="text-white font-medium">
            Статьи
          </NuxtLink>
          <NuxtLink to="/faq" class="hover:text-white transition-colors" active-class="text-white font-medium">
            FAQ
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-3">
          <NuxtLink to="/login" class="wf-btn-primary text-xs sm:text-sm">
            Войти
          </NuxtLink>
        </div>
      </div>

      <!-- Мобильное меню ссылок -->
      <div class="sm:hidden border-t border-[#2E2B5F] px-4 py-2 flex items-center justify-around text-xs text-slate-300">
        <NuxtLink to="/" active-class="text-white font-semibold">Главная</NuxtLink>
        <NuxtLink to="/help" active-class="text-white font-semibold">Помощь</NuxtLink>
        <NuxtLink to="/articles" active-class="text-white font-semibold">Статьи</NuxtLink>
        <NuxtLink to="/faq" active-class="text-white font-semibold">FAQ</NuxtLink>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-[#2E2B5F] py-8 mt-12 text-xs text-slate-400">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>© 2026 WorkFlow. Единая система управления обращениями.</span>
        <div class="flex items-center gap-4">
          <NuxtLink to="/help" class="hover:text-white">Центр помощи</NuxtLink>
          <NuxtLink to="/articles" class="hover:text-white">Статьи</NuxtLink>
          <NuxtLink to="/faq" class="hover:text-white">FAQ</NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>
