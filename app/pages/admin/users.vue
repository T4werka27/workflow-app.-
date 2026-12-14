<script setup lang="ts">
import type { UserItem } from '~/types/request'
import { ROLE_LABELS } from '../../../shared/utils/validation'

const { data: usersList, refresh, pending } = useFetch<UserItem[]>('/api/users', { default: () => [] })
const actionError = ref('')

const toggleActive = async (target: UserItem) => {
  actionError.value = ''
  try {
    await $fetch<unknown, string>(`/api/users/${target.id}`, {
      method: 'PATCH',
      body: { isActive: !target.isActive }
    })
    await refresh()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string } }
    actionError.value = e?.data?.message || 'Ошибка обновления пользователя'
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold">Управление пользователями</h1>
      <p class="text-sm text-slate-400 mt-1">Раздел доступен только роли Admin. Деактивированных сотрудников нельзя назначать на заявки.</p>
    </div>

    <div v-if="actionError" class="wf-card border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-300">
      {{ actionError }}
    </div>

    <div v-if="pending" class="wf-card p-6 text-sm text-slate-400">Загрузка пользователей...</div>

    <div v-else class="wf-card overflow-x-auto">
      <table class="w-full text-left border-collapse text-sm">
        <thead>
          <tr class="border-b border-[#2E2B5F] text-xs uppercase text-slate-400 bg-[#151332]/60">
            <th class="py-3 px-4">Сотрудник / Клиент</th>
            <th class="py-3 px-4">Email</th>
            <th class="py-3 px-4">Роль</th>
            <th class="py-3 px-4">Статус</th>
            <th class="py-3 px-4 text-right">Действие</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#2E2B5F]">
          <tr v-for="u in usersList" :key="u.id" class="hover:bg-[#25224D]/40">
            <td class="py-3 px-4 font-medium text-white">{{ u.name }}</td>
            <td class="py-3 px-4 text-slate-300">{{ u.email }}</td>
            <td class="py-3 px-4 text-indigo-300">{{ ROLE_LABELS[u.role] }}</td>
            <td class="py-3 px-4">
              <span
                class="px-2 py-0.5 rounded-full text-xs font-medium"
                :class="u.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'"
              >
                {{ u.isActive ? 'Активен' : 'Деактивирован' }}
              </span>
            </td>
            <td class="py-3 px-4 text-right">
              <button
                type="button"
                class="wf-btn-secondary !py-1 !px-3 text-xs"
                @click="toggleActive(u)"
              >
                {{ u.isActive ? 'Деактивировать' : 'Активировать' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
