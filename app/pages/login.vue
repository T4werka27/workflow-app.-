<script setup lang="ts">
definePageMeta({ layout: 'public' })
import { useAuth } from '~/composables/useAuth'
const route = useRoute()
const { login } = useAuth()

const email = ref('client@workflow.ru')
const password = ref('123456')
const errorMessage = ref('')
const isSubmitting = ref(false)

const isExpired = computed(() => route.query.expired === '1')

const quickAccounts = [
  { role: 'Client', label: 'Клиент (ООО «Альфа-Трейд»)', email: 'client@workflow.ru' },
  { role: 'Operator', label: 'Оператор', email: 'operator@workflow.ru' },
  { role: 'Agent', label: 'Исполнитель', email: 'agent@workflow.ru' },
  { role: 'Admin', label: 'Администратор', email: 'admin@workflow.ru' }
]

const selectAccount = (accEmail: string) => {
  email.value = accEmail
  password.value = '123456'
  errorMessage.value = ''
}

const handleLogin = async () => {
  errorMessage.value = ''
  isSubmitting.value = true
  try {
    await login(email.value, password.value)
    await navigateTo('/requests')
  } catch (err: unknown) {
    const e = err as { data?: { message?: string } }
    errorMessage.value = e?.data?.message || 'Ошибка входа. Проверьте email и пароль.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="max-w-md mx-auto px-4 py-12 sm:py-16 space-y-4">
    <!-- Плашка истечения сессии (экран 4.02) -->
    <div v-if="isExpired" class="wf-card border-amber-500/40 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-200">
      <strong>Сессия истекла</strong><br />
      Войдите снова, чтобы продолжить работу
    </div>

    <div class="wf-card p-6 sm:p-8 space-y-6">
      <div class="text-center space-y-2">
        <h1 class="text-2xl font-bold">Вход в WorkFlow</h1>
        <p class="text-sm text-slate-400">Авторизация через PostgreSQL и серверную сессию</p>
      </div>

      <!-- Быстрый выбор роли из seed-данных -->
      <div class="space-y-2">
        <div class="text-xs text-slate-400">Тестовые аккаунты (пароль: 123456):</div>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="acc in quickAccounts"
            :key="acc.email"
            type="button"
            class="px-2.5 py-2 rounded-lg border text-left text-xs transition-colors"
            :class="email === acc.email ? 'bg-[#5668F7]/20 border-[#5668F7] text-white' : 'bg-[#151332] border-[#2E2B5F] text-slate-300 hover:border-slate-500'"
            @click="selectAccount(acc.email)"
          >
            <div class="font-semibold">{{ acc.role }}</div>
            <div class="text-[11px] text-slate-400 truncate">{{ acc.email }}</div>
          </button>
        </div>
      </div>

      <form class="space-y-4" @submit.prevent="handleLogin">
        <div>
          <label for="email" class="block text-xs font-medium text-slate-300 mb-1.5">Электронная почта</label>
          <input id="email" v-model="email" type="email" required class="wf-input" />
        </div>

        <div>
          <label for="password" class="block text-xs font-medium text-slate-300 mb-1.5">Пароль</label>
          <input id="password" v-model="password" type="password" required class="wf-input" />
        </div>

        <p v-if="errorMessage" class="text-xs text-rose-400">{{ errorMessage }}</p>

        <button type="submit" class="wf-btn-primary w-full py-2.5" :disabled="isSubmitting">
          {{ isSubmitting ? 'Выполняется вход...' : 'Войти в систему' }}
        </button>
      </form>

      <div class="text-center text-xs text-slate-400 pt-2 border-t border-[#2E2B5F]">
        Нет аккаунта? <NuxtLink to="/register" class="text-indigo-300 hover:underline">Зарегистрировать компанию</NuxtLink>
      </div>
    </div>
  </div>
</template>
