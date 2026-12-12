<script setup lang="ts">
defineProps<{
  error: { statusCode?: number; message?: string }
}>()

const handleClearError = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="min-h-screen bg-[#111026] text-white flex items-center justify-center p-4">
    <div class="wf-card max-w-md w-full p-8 text-center space-y-4">
      <div class="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#5668F7] to-[#D946EF]">
        {{ error?.statusCode || 404 }}
      </div>
      <h1 class="text-xl font-semibold">Страница не найдена</h1>
      <p class="text-sm text-slate-400">
        Похоже, вы перешли по несуществующему адресу или страница была перемещена.
      </p>
      <button type="button" class="wf-btn-primary w-full" @click="handleClearError">
        На главную
      </button>
    </div>
  </div>
</template>
