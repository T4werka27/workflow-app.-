<script setup lang="ts">
import type { SupportRequest } from '~/types/request'
import { usePreferencesStore } from '~/stores/preferences'
defineProps<{
  items: SupportRequest[]
}>()

const preferences = usePreferencesStore()
onMounted(() => preferences.initPreferences())

const cellPadding = computed(() => (preferences.isCompact ? 'py-2 px-3' : 'py-3.5 px-4'))
</script>

<template>
  <div>
    <!-- Мобильный вид (360px): карточки -->
    <div class="grid grid-cols-1 md:hidden" :class="preferences.isCompact ? 'gap-2' : 'gap-3'">
      <NuxtLink
        v-for="req in items"
        :key="req.id"
        :to="`/requests/${req.id}`"
        class="wf-card block hover:border-[#5668F7] transition-colors"
        :class="preferences.isCompact ? 'p-3 space-y-2' : 'p-4 space-y-3'"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-mono text-indigo-300">{{ req.number }}</span>
          <UiBadge type="status" :value="req.status" />
        </div>
        <h3 class="font-medium text-sm text-white leading-snug">{{ req.title }}</h3>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#2E2B5F] text-xs text-slate-400">
          <UiBadge type="priority" :value="req.priority" />
          <span>{{ req.assignee }}</span>
        </div>
      </NuxtLink>
    </div>

    <!-- Планшет и Desktop (768px и 1280px): таблица -->
    <div class="hidden md:block wf-card overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b border-[#2E2B5F] text-xs uppercase text-slate-400 bg-[#151332]/60">
            <th :class="cellPadding" class="font-medium">Номер</th>
            <th :class="cellPadding" class="font-medium">Тема заявки</th>
            <th :class="cellPadding" class="font-medium hidden lg:table-cell">Клиент</th>
            <th :class="cellPadding" class="font-medium hidden lg:table-cell">Исполнитель</th>
            <th :class="cellPadding" class="font-medium">Статус</th>
            <th :class="cellPadding" class="font-medium">Приоритет</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#2E2B5F]" :class="preferences.isCompact ? 'text-xs' : 'text-sm'">
          <tr
            v-for="req in items"
            :key="req.id"
            class="hover:bg-[#25224D]/60 transition-colors"
          >
            <td :class="cellPadding" class="font-mono text-xs text-indigo-300 whitespace-nowrap">
              <NuxtLink :to="`/requests/${req.id}`" class="hover:underline">
                {{ req.number }}
              </NuxtLink>
            </td>
            <td :class="cellPadding" class="font-medium text-white max-w-md">
              <NuxtLink :to="`/requests/${req.id}`" class="hover:text-indigo-300 transition-colors line-clamp-1">
                {{ req.title }}
              </NuxtLink>
              <div v-if="!preferences.isCompact" class="text-xs text-slate-400 mt-0.5 lg:hidden">{{ req.client }}</div>
            </td>
            <td :class="cellPadding" class="text-slate-300 whitespace-nowrap hidden lg:table-cell">
              {{ req.client }}
            </td>
            <td :class="cellPadding" class="text-slate-300 whitespace-nowrap hidden lg:table-cell">
              {{ req.assignee }}
            </td>
            <td :class="cellPadding" class="whitespace-nowrap">
              <UiBadge type="status" :value="req.status" />
            </td>
            <td :class="cellPadding" class="whitespace-nowrap">
              <UiBadge type="priority" :value="req.priority" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

