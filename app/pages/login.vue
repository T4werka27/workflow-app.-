<script setup lang="ts">
definePageMeta({
  layout: 'public'
})

const email = ref('alexey.smirnov@workflow.ru')
const password = ref('••••••••••••')
const isSubmitting = ref(false)

const handleLogin = async () => {
  isSubmitting.value = true
  await new Promise(resolve => setTimeout(resolve, 300))
  isSubmitting.value = false
  await navigateTo('/dashboard')
}
</script>

<template>
  <div class="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
    <div class="wf-card w-full max-w-md p-6 sm:p-8 space-y-6">
      <div class="text-center space-y-2">
        <h1 class="text-2xl font-bold">С возвращением</h1>
        <p class="text-sm text-slate-400">Войдите в рабочее пространство WorkFlow</p>
      </div>

      <form class="space-y-4" @submit.prevent="handleLogin">
        <div>
          <label for="email" class="block text-xs text-slate-300 mb-1.5">Рабочий Email</label>
          <input id="email" v-model="email" type="email" required class="wf-input" placeholder="name@company.ru" />
        </div>

        <div>
          <label for="password" class="block text-xs text-slate-300 mb-1.5">Пароль</label>
          <input id="password" v-model="password" type="password" required class="wf-input" placeholder="Введите пароль" />
        </div>

        <button type="submit" class="wf-btn-primary w-full py-3" :disabled="isSubmitting">
          {{ isSubmitting ? 'Вход...' : 'Войти в систему' }}
        </button>
      </form>

      <p class="text-xs text-center text-slate-400">
        Демо-режим: подойдут любые заполненные данные.
      </p>
    </div>
  </div>
</template>
