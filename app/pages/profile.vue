<script setup lang="ts">
import { usePreferencesStore, type ListDensity } from '~/stores/preferences'

const preferences = usePreferencesStore()
onMounted(() => preferences.initPreferences())

const fullName = ref('Алексей Смирнов')
const email = ref('alexey.smirnov@workflow.ru')
const role = ref('Старший инженер поддержки')
const saved = ref(false)

const saveProfile = () => {
  saved.value = true
  setTimeout(() => { saved.value = false }, 2000)
}
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold">Профиль</h1>
      <p class="text-sm text-slate-400 mt-1">Ваши данные и настройки интерфейса</p>
    </div>

    <div class="wf-card p-6 space-y-6">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-full bg-gradient-to-tr from-[#5668F7] to-[#D946EF] flex items-center justify-center text-base font-bold">АС</div>
        <div>
          <div class="font-semibold text-base">{{ fullName }}</div>
          <div class="text-xs text-slate-400">Роль: {{ role }}</div>
        </div>
      </div>

      <form class="space-y-4 pt-4 border-t border-[#2E2B5F]" @submit.prevent="saveProfile">
        <div>
          <label class="block text-xs text-slate-300 mb-1.5">Имя</label>
          <input v-model="fullName" type="text" class="wf-input" />
        </div>
        <div>
          <label class="block text-xs text-slate-300 mb-1.5">Электронная почта</label>
          <input v-model="email" type="email" class="wf-input" />
        </div>
        <button type="submit" class="wf-btn-primary">Сохранить изменения</button>
        <p v-if="saved" class="text-xs text-emerald-400">✓ Личные данные сохранены</p>
      </form>
    </div>

    <div class="wf-card p-6 space-y-4">
      <h2 class="text-base font-semibold">Настройки интерфейса</h2>
      <div>
        <label for="density-select" class="block text-xs text-slate-300 mb-1.5">Плотность списка</label>
        <select
          id="density-select"
          :value="preferences.listDensity"
          class="wf-input"
          @change="preferences.setListDensity(($event.target as HTMLSelectElement).value as ListDensity)"
        >
          <option value="normal">Обычная</option>
          <option value="compact">Компактная</option>
        </select>
        <p class="text-xs text-slate-400 mt-2">Настройка сохраняется локально и применяется к таблице заявок даже после обновления страницы.</p>
      </div>
    </div>

    <div>
      <NuxtLink to="/login" class="wf-btn-secondary text-rose-300">Выйти из аккаунта</NuxtLink>
    </div>
  </div>
</template>
