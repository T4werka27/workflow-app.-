<script setup lang="ts">
import { STATUS_LABELS, PRIORITY_LABELS, SORT_LABELS } from '~/utils/mockRequests'
import { usePreferencesStore } from '~/stores/preferences'
import { useRequestUiStore } from '~/stores/requestUi'
import type { RawApiRequest } from '~/types/request'

const {
  requests,
  lookups,
  pending,
  formattedError,
  refresh,
  searchInput,
  debouncedSearch,
  statusFilter,
  priorityFilter,
  assigneeFilter,
  sortOrder,
  page,
  limit,
  totalItems,
  totalPages,
  stats,
  hasIncompleteItems,
  resetFilters,
  triggerErrorTest,
} = useRequests()

const preferences = usePreferencesStore()
const uiStore = useRequestUiStore()

onMounted(() => preferences.initPreferences())

const isModalOpen = ref(false)

const shownRange = computed(() => {
  if (totalItems.value === 0) return '0 из 0'
  const from = (page.value - 1) * limit + 1
  const to = Math.min(page.value * limit, totalItems.value)
  return `${from}–${to} из ${totalItems.value}`
})

const handleListUndo = async () => {
  const change = uiStore.lastChange
  if (!change) return
  try {
    await $fetch<RawApiRequest>(`/api/requests/${change.requestId}`, {
      method: 'PATCH',
      body: { [change.field]: change.prevValue }
    })
    uiStore.clearUndo()
    await refresh()
  } catch {
    uiStore.showRollbackError({
      requestId: change.requestId,
      title: 'Не удалось отменить изменение',
      description: 'Ошибка сервера при выполнении Undo. Обновите список и попробуйте снова.'
    })
  }
}

const handleReloadFromConflict = async () => {
  uiStore.clearConflictError()
  await refresh()
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold">Заявки</h1>
        <p class="text-sm text-slate-400 mt-1">Все обращения и приоритеты</p>
      </div>
      <button type="button" class="wf-btn-primary" @click="isModalOpen = true">+ Создать заявку</button>
    </div>

    <RequestActionBanners @undo="handleListUndo" @reload-request="handleReloadFromConflict" />

    <div v-if="preferences.isCompact" class="wf-card px-4 py-2.5 text-xs sm:text-sm text-slate-300 flex items-center justify-between">
      <span>Плотность списка: <strong class="text-white">компактная</strong></span>
      <NuxtLink to="/profile" class="text-xs text-indigo-300 hover:underline">Изменить в профиле</NuxtLink>
    </div>

    <div v-if="debouncedSearch.trim()" class="wf-card border-indigo-500/40 bg-indigo-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <span class="text-sm">По запросу <strong class="text-white">«{{ debouncedSearch }}»</strong> найдено: <strong class="text-indigo-300">{{ totalItems }}</strong></span>
      <button type="button" class="text-xs text-indigo-300 hover:underline" @click="searchInput = ''">Сбросить поиск</button>
    </div>

    <div v-if="hasIncompleteItems && !pending && !formattedError" class="wf-card border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200 flex items-center gap-2.5">
      <span>⚠️</span>
      <span>Часть данных отдельной заявки недоступна. Остальные обращения отображены.</span>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <StatCard title="Новые" :value="stats.newCount" accent-class="text-blue-400" />
      <StatCard title="В работе" :value="stats.inProgressCount" accent-class="text-amber-400" />
      <StatCard title="Ожидают ответа" :value="stats.waitingCount" accent-class="text-purple-400" />
      <StatCard title="Решены" :value="stats.resolvedCount" accent-class="text-emerald-400" />
    </div>

    <div class="wf-card p-4 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input v-model="searchInput" type="search" placeholder="Поиск по номеру или теме..." class="wf-input" />
        <select v-model="statusFilter" class="wf-input">
          <option value="all">Все статусы</option>
          <option v-for="(label, key) in STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
        </select>
        <select v-model="priorityFilter" class="wf-input">
          <option value="all">Все приоритеты</option>
          <option v-for="(label, key) in PRIORITY_LABELS" :key="key" :value="key">{{ label }}</option>
        </select>
        <select v-model="assigneeFilter" class="wf-input">
          <option value="all">Все исполнители</option>
          <option value="unassigned">Не назначен</option>
          <option v-for="user in lookups.users" :key="user.id" :value="user.id">{{ user.name }}</option>
        </select>
        <select v-model="sortOrder" class="wf-input">
          <option v-for="(label, key) in SORT_LABELS" :key="key" :value="key">{{ label }}</option>
        </select>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#2E2B5F] text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-slate-400">Тест ошибок API:</span>
          <button type="button" class="wf-btn-secondary !py-1 !px-2.5 text-xs" @click="triggerErrorTest('429')">Ошибка 429</button>
          <button type="button" class="wf-btn-secondary !py-1 !px-2.5 text-xs" @click="triggerErrorTest('500')">Ошибка 500</button>
          <button type="button" class="wf-btn-secondary !py-1 !px-2.5 text-xs" @click="triggerErrorTest('')">Обновить (200 OK)</button>
        </div>
        <button v-if="searchInput || statusFilter !== 'all' || priorityFilter !== 'all' || assigneeFilter !== 'all' || sortOrder !== 'newest'" type="button" class="text-indigo-300 hover:underline" @click="resetFilters">Сбросить фильтры</button>
      </div>
    </div>

    <ListStateView v-if="pending" type="loading" />
    <ListStateView v-else-if="formattedError" type="error" :message="formattedError" @retry="triggerErrorTest('')" />
    <ListStateView v-else-if="requests.length === 0" type="empty" @reset="resetFilters" />
    <template v-else>
      <RequestList :items="requests" />
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-sm text-slate-400">
        <span>Показано {{ shownRange }}</span>
        <nav class="flex items-center gap-1.5">
          <button type="button" class="wf-btn-secondary !py-1.5 !px-3 text-xs" :disabled="page <= 1" @click="page--">Назад</button>
          <button
            v-for="p in totalPages"
            :key="p"
            type="button"
            class="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
            :class="p === page ? 'bg-[#5668F7] border-[#5668F7] text-white' : 'bg-[#1C1A3E] border-[#2E2B5F] text-slate-300 hover:bg-[#25224D]'"
            @click="page = p"
          >{{ p }}</button>
          <button type="button" class="wf-btn-secondary !py-1.5 !px-3 text-xs" :disabled="page >= totalPages" @click="page++">Далее</button>
        </nav>
      </div>
    </template>

    <LazyCreateRequestModal
      v-if="isModalOpen"
      :is-open="isModalOpen"
      :categories="lookups.categories"
      @close="isModalOpen = false"
      @created="refresh()"
    />

  </div>
</template>
