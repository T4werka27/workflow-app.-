<script setup lang="ts">
defineProps<{
  type: 'loading' | 'empty' | 'error'
  message?: string
}>()

defineEmits<{
  retry: []
  reset: []
}>()
</script>

<template>
  <!-- Loading Skeleton -->
  <div v-if="type === 'loading'" class="space-y-3" aria-busy="true" aria-label="Загрузка данных">
    <div v-for="n in 4" :key="n" class="wf-card p-4 animate-pulse flex items-center justify-between gap-4">
      <div class="space-y-2 flex-1">
        <div class="h-3.5 bg-[#2E2B5F] rounded w-24"></div>
        <div class="h-4 bg-[#2E2B5F] rounded w-2/3"></div>
      </div>
      <div class="h-6 bg-[#2E2B5F] rounded-full w-20"></div>
    </div>
  </div>

  <!-- Empty State -->
  <div v-else-if="type === 'empty'" class="wf-card p-10 text-center space-y-4">
    <div class="text-4xl">📭</div>
    <h3 class="text-lg font-semibold">Заявки не найдены</h3>
    <p class="text-sm text-slate-400 max-w-md mx-auto">
      По выбранным фильтрам ничего не нашлось или список заявок пока пуст.
    </p>
    <button type="button" class="wf-btn-secondary" @click="$emit('reset')">
      Сбросить фильтры и обновить
    </button>
  </div>

  <!-- Error State -->
  <div v-else-if="type === 'error'" class="wf-card border-rose-500/40 p-10 text-center space-y-4">
    <div class="text-4xl">⚠️</div>
    <h3 class="text-lg font-semibold text-rose-300">Ошибка загрузки данных</h3>
    <p class="text-sm text-slate-300 max-w-md mx-auto">
      {{ message || 'Произошла ошибка при получении списка заявок.' }}
    </p>
    <button type="button" class="wf-btn-primary" @click="$emit('retry')">
      Повторить попытку
    </button>
  </div>
</template>
