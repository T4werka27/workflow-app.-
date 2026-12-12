<script setup lang="ts">
import { STATUS_LABELS, PRIORITY_LABELS, ASSIGNEES } from '~/utils/mockRequests'

const {
  filteredRequests,
  isLoading,
  errorMessage,
  searchQuery,
  statusFilter,
  priorityFilter,
  assigneeFilter,
  stats,
  resetFilters,
  simulateScenario,
  createRequest
} = useRequests()

const isModalOpen = ref(false)

const handleResetAndReload = async () => {
  resetFilters()
  await simulateScenario('normal')
}
</script>

<template>
  <div class="space-y-6">
    <!-- Заголовок и кнопка создания -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold">Заявки</h1>
        <p class="text-sm text-slate-400 mt-1">Управление обращениями, фильтрация и назначение исполнителей</p>
      </div>
      <button type="button" class="wf-btn-primary" @click="isModalOpen = true">
        + Создать заявку
      </button>
    </div>

    <!-- Мини-метрики -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <StatCard title="Всего" :value="stats.total" />
      <StatCard title="Новые" :value="stats.newCount" accent-class="text-blue-400" />
      <StatCard title="В работе" :value="stats.inProgressCount" accent-class="text-amber-400" />
      <StatCard title="Решены" :value="stats.resolvedCount" accent-class="text-emerald-400" />
    </div>

    <!-- Панель фильтров -->
    <div class="wf-card p-4 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          v-model="searchQuery"
          type="search"
          aria-label="Поиск по номеру, теме или клиенту"
          placeholder="Поиск по номеру или теме..."
          class="wf-input"
        />

        <select v-model="statusFilter" aria-label="Фильтр по статусу" class="wf-input">
          <option value="all">Все статусы</option>
          <option v-for="(label, key) in STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
        </select>

        <select v-model="priorityFilter" aria-label="Фильтр по приоритету" class="wf-input">
          <option value="all">Все приоритеты</option>
          <option v-for="(label, key) in PRIORITY_LABELS" :key="key" :value="key">{{ label }}</option>
        </select>

        <select v-model="assigneeFilter" aria-label="Фильтр по исполнителю" class="wf-input">
          <option value="all">Все исполнители</option>
          <option v-for="person in ASSIGNEES" :key="person" :value="person">{{ person }}</option>
        </select>
      </div>

      <!-- Панель проверки mock-сценариев (loading / empty / error) -->
      <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#2E2B5F] text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-slate-400">Тест состояний UI:</span>
          <button type="button" class="wf-btn-secondary !py-1 !px-2.5 text-xs" @click="simulateScenario('normal')">
            Загрузка (Normal)
          </button>
          <button type="button" class="wf-btn-secondary !py-1 !px-2.5 text-xs" @click="simulateScenario('empty')">
            Пустой список (Empty)
          </button>
          <button type="button" class="wf-btn-secondary !py-1 !px-2.5 text-xs" @click="simulateScenario('error')">
            Ошибка (Error)
          </button>
        </div>
        <button
          v-if="searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || assigneeFilter !== 'all'"
          type="button"
          class="text-indigo-300 hover:underline"
          @click="resetFilters"
        >
          Сбросить фильтры
        </button>
      </div>
    </div>

    <!-- Состояния списка -->
    <ListStateView v-if="isLoading" type="loading" />
    <ListStateView
      v-else-if="errorMessage"
      type="error"
      :message="errorMessage"
      @retry="simulateScenario('normal')"
    />
    <ListStateView
      v-else-if="filteredRequests.length === 0"
      type="empty"
      @reset="handleResetAndReload"
    />
    <RequestList v-else :items="filteredRequests" />

    <!-- Модальное окно создания заявки -->
    <CreateRequestModal
      :is-open="isModalOpen"
      @close="isModalOpen = false"
      @submit="createRequest"
    />
  </div>
</template>
