<script setup lang="ts">
const isMobileMenuOpen = ref(false)
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#111026] text-white">
    <header class="border-b border-[#2E2B5F] bg-[#151332]/80 backdrop-blur sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <NuxtLink to="/" class="flex items-center gap-2.5 font-bold text-xl tracking-tight">
          <span class="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#5668F7] to-[#D946EF] flex items-center justify-center text-sm">W</span>
          <span>WorkFlow</span>
        </NuxtLink>

        <!-- Desktop меню -->
        <nav aria-label="Публичная навигация" class="hidden md:flex items-center gap-6 text-sm text-slate-300">
          <NuxtLink to="/" class="hover:text-white transition-colors" active-class="text-white font-medium">Главная</NuxtLink>
          <a href="#how-it-works" class="hover:text-white transition-colors">Как работает</a>
          <a href="#features" class="hover:text-white transition-colors">Возможности</a>
        </nav>

        <div class="hidden md:flex items-center gap-3">
          <NuxtLink to="/login" class="wf-btn-primary">Войти</NuxtLink>
        </div>

        <!-- Кнопка мобильного меню (360px) -->
        <button
          type="button"
          class="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#25224D]"
          :aria-expanded="isMobileMenuOpen"
          aria-label="Открыть меню"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
          @keydown.esc="isMobileMenuOpen = false"
        >
          <span class="text-xl">{{ isMobileMenuOpen ? '✕' : '☰' }}</span>
        </button>
      </div>

      <!-- Выпадающее мобильное меню -->
      <div v-if="isMobileMenuOpen" class="md:hidden border-t border-[#2E2B5F] bg-[#151332] px-4 py-4 space-y-3">
        <NuxtLink to="/" class="block py-2 text-slate-200 hover:text-white" @click="isMobileMenuOpen = false">Главная</NuxtLink>
        <a href="#how-it-works" class="block py-2 text-slate-200 hover:text-white" @click="isMobileMenuOpen = false">Как работает</a>
        <a href="#features" class="block py-2 text-slate-200 hover:text-white" @click="isMobileMenuOpen = false">Возможности</a>
        <NuxtLink to="/login" class="wf-btn-primary w-full text-center" @click="isMobileMenuOpen = false">Войти</NuxtLink>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-[#2E2B5F] py-6 text-sm text-slate-400">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>WorkFlow © 2026 — Система управления заявками</span>
        <div class="flex gap-6">
          <NuxtLink to="/login" class="hover:text-white">Вход для команды</NuxtLink>
          <NuxtLink to="/dashboard" class="hover:text-white">Демо-кабинет</NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>
