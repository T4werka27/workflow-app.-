<script setup lang="ts">
import { ROLE_LABELS } from '../../shared/utils/validation'
import { useAuth } from '~/composables/useAuth'
const { user, logout } = useAuth()
const isMobileMenuOpen = ref(false)
</script>

<template>
  <header class="border-b border-[#2E2B5F] bg-[#151332]/90 backdrop-blur sticky top-0 z-30">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-6">
        <NuxtLink to="/dashboard" class="flex items-center gap-2.5 font-bold text-lg text-white">
          <span class="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#5668F7] to-[#D946EF] flex items-center justify-center text-sm font-bold">
            W
          </span>
          <span>WorkFlow</span>
        </NuxtLink>

        <nav aria-label="Основная навигация" class="hidden md:flex items-center gap-1">
          <NuxtLink
            to="/dashboard"
            class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-[#1C1A3E] transition-colors"
            active-class="bg-[#1C1A3E] text-white font-medium"
          >
            Обзор
          </NuxtLink>
          <NuxtLink
            to="/requests"
            class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-[#1C1A3E] transition-colors"
            active-class="bg-[#1C1A3E] text-white font-medium"
          >
            {{ user?.role === 'Client' ? 'Мои заявки' : 'Заявки' }}
          </NuxtLink>
          <NuxtLink
            v-if="user?.role === 'Admin'"
            to="/admin/users"
            class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-[#1C1A3E] transition-colors"
            active-class="bg-[#1C1A3E] text-white font-medium"
          >
            Пользователи
          </NuxtLink>
          <NuxtLink
            to="/profile"
            class="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-[#1C1A3E] transition-colors"
            active-class="bg-[#1C1A3E] text-white font-medium"
          >
            Профиль
          </NuxtLink>
        </nav>
      </div>

      <div class="hidden md:flex items-center gap-3">
        <div v-if="user" class="text-right">
          <div class="text-xs font-medium text-white">{{ user.name }}</div>
          <div class="text-[11px] text-indigo-300">{{ ROLE_LABELS[user.role] }}</div>
        </div>
        <button type="button" class="wf-btn-secondary !py-1.5 !px-3 text-xs text-rose-300" @click="logout(false)">
          Выйти
        </button>
      </div>

      <button
        type="button"
        class="md:hidden p-2 rounded-lg border border-[#2E2B5F] text-slate-200 hover:bg-[#1C1A3E]"
        aria-label="Открыть меню"
        @click="isMobileMenuOpen = !isMobileMenuOpen"
      >
        ☰
      </button>
    </div>

    <div v-if="isMobileMenuOpen" class="md:hidden border-t border-[#2E2B5F] bg-[#151332] px-4 py-3 space-y-2">
      <NuxtLink to="/dashboard" class="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-[#1C1A3E]" @click="isMobileMenuOpen = false">
        Обзор
      </NuxtLink>
      <NuxtLink to="/requests" class="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-[#1C1A3E]" @click="isMobileMenuOpen = false">
        {{ user?.role === 'Client' ? 'Мои заявки' : 'Заявки' }}
      </NuxtLink>
      <NuxtLink v-if="user?.role === 'Admin'" to="/admin/users" class="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-[#1C1A3E]" @click="isMobileMenuOpen = false">
        Пользователи
      </NuxtLink>
      <NuxtLink to="/profile" class="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-[#1C1A3E]" @click="isMobileMenuOpen = false">
        Профиль
      </NuxtLink>
      <button type="button" class="w-full text-left px-3 py-2 rounded-lg text-sm text-rose-300 hover:bg-[#1C1A3E]" @click="logout(false)">
        Выйти ({{ user?.name }})
      </button>
    </div>
  </header>
</template>
