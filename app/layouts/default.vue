<script setup lang="ts">
const isMobileNavOpen = ref(false)
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#111026] text-white">
    <header class="border-b border-[#2E2B5F] bg-[#151332] sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div class="flex items-center gap-8">
          <NuxtLink to="/dashboard" class="flex items-center gap-2.5 font-bold text-xl tracking-tight">
            <span class="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#5668F7] to-[#D946EF] flex items-center justify-center text-sm">W</span>
            <span>WorkFlow</span>
          </NuxtLink>

          <nav aria-label="Основная навигация" class="hidden md:flex items-center gap-2">
            <NuxtLink
              to="/dashboard"
              class="px-3.5 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-[#25224D] transition-colors"
              active-class="!bg-[#25224D] !text-white font-medium"
            >
              Обзор
            </NuxtLink>
            <NuxtLink
              to="/requests"
              class="px-3.5 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-[#25224D] transition-colors"
              active-class="!bg-[#25224D] !text-white font-medium"
            >
              Заявки
            </NuxtLink>
          </nav>
        </div>

        <div class="hidden md:flex items-center gap-3">
          <NuxtLink
            to="/profile"
            class="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-[#25224D] transition-colors"
            active-class="bg-[#25224D]"
          >
            <span class="w-8 h-8 rounded-full bg-[#5668F7]/30 border border-[#5668F7] flex items-center justify-center text-xs font-semibold">
              АС
            </span>
            <span class="text-sm text-slate-200">Алексей Смирнов</span>
          </NuxtLink>
          <NuxtLink to="/login" class="wf-btn-secondary !py-1.5 !px-3 text-xs">
            Выйти
          </NuxtLink>
        </div>

        <button
          type="button"
          class="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#25224D]"
          :aria-expanded="isMobileNavOpen"
          aria-label="Открыть навигацию"
          @click="isMobileNavOpen = !isMobileNavOpen"
          @keydown.esc="isMobileNavOpen = false"
        >
          <span class="text-xl">{{ isMobileNavOpen ? '✕' : '☰' }}</span>
        </button>
      </div>

      <!-- Мобильное меню (360px) -->
      <div v-if="isMobileNavOpen" class="md:hidden border-t border-[#2E2B5F] bg-[#151332] px-4 py-3 space-y-2">
        <NuxtLink to="/dashboard" class="block px-3 py-2 rounded-lg hover:bg-[#25224D]" @click="isMobileNavOpen = false">Обзор</NuxtLink>
        <NuxtLink to="/requests" class="block px-3 py-2 rounded-lg hover:bg-[#25224D]" @click="isMobileNavOpen = false">Заявки</NuxtLink>
        <NuxtLink to="/profile" class="block px-3 py-2 rounded-lg hover:bg-[#25224D]" @click="isMobileNavOpen = false">Профиль (Алексей Смирнов)</NuxtLink>
        <NuxtLink to="/login" class="block px-3 py-2 rounded-lg text-rose-400 hover:bg-[#25224D]" @click="isMobileNavOpen = false">Выйти</NuxtLink>
      </div>
    </header>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <slot />
    </main>
  </div>
</template>
