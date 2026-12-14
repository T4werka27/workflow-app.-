<script setup lang="ts">
definePageMeta({ layout: 'public' })
import { useAuth } from '../composables/useAuth'

const { register } = useAuth()

const name = ref('')
const companyName = ref('')
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const isSubmitting = ref(false)

const handleRegister = async () => {
  errorMessage.value = ''
  isSubmitting.value = true
  try {
    await register({
      name: name.value,
      companyName: companyName.value,
      email: email.value,
      password: password.value
    })
    await navigateTo('/requests')
  } catch (err: unknown) {
    const e = err as { data?: { message?: string } }
    errorMessage.value = e?.data?.message || 'Ошибка регистрации'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="max-w-md mx-auto px-4 py-12 sm:py-16">
    <div class="wf-card p-6 sm:p-8 space-y-6">
      <div class="text-center space-y-2">
        <h1 class="text-2xl font-bold">Регистрация</h1>
        <p class="text-sm text-slate-400">Создайте аккаунт клиента для работы с обращениями</p>
      </div>

      <form class="space-y-4" @submit.prevent="handleRegister">
        <div>
          <label for="reg-name" class="block text-xs font-medium text-slate-300 mb-1.5">Имя</label>
          <input id="reg-name" v-model="name" type="text" placeholder="Анна Смирнова" required class="wf-input" />
        </div>

        <div>
          <label for="reg-company" class="block text-xs font-medium text-slate-300 mb-1.5">Компания</label>
          <input id="reg-company" v-model="companyName" type="text" placeholder="ООО «Ромашка»" required class="wf-input" />
        </div>

        <div>
          <label for="reg-email" class="block text-xs font-medium text-slate-300 mb-1.5">Электронная почта</label>
          <input id="reg-email" v-model="email" type="email" placeholder="client@company.ru" required class="wf-input" />
        </div>

        <div>
          <label for="reg-pass" class="block text-xs font-medium text-slate-300 mb-1.5">Пароль</label>
          <input id="reg-pass" v-model="password" type="password" placeholder="Минимум 6 символов" required class="wf-input" />
        </div>

        <p v-if="errorMessage" class="text-xs text-rose-400">{{ errorMessage }}</p>

        <button type="submit" class="wf-btn-primary w-full py-2.5" :disabled="isSubmitting">
          {{ isSubmitting ? 'Создаём аккаунт...' : 'Создать аккаунт' }}
        </button>
      </form>

      <div class="text-center text-xs text-slate-400 pt-2 border-t border-[#2E2B5F]">
        Уже зарегистрированы? <NuxtLink to="/login" class="text-indigo-300 hover:underline">Войти</NuxtLink>
      </div>
    </div>
  </div>
</template>
