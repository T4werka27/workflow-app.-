<script setup lang="ts">
import { useRequestUiStore } from '~/stores/requestUi'

const uiStore = useRequestUiStore()

defineEmits<{
  undo: []
  reloadRequest: [requestId: string]
}>()
</script>

<template>
  <div class="space-y-3">
    <!-- Плашка успешного optimistic-обновления с кнопкой Undo (экраны 3.03 и 3.04) -->
    <div
      v-if="uiStore.lastChange"
      role="status"
      class="wf-card border-indigo-500/40 bg-[#1C1A3E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div class="space-y-1">
        <div class="text-sm font-medium text-white">
          {{ uiStore.lastChange.labelText }}
        </div>
        <div class="text-xs text-slate-400">
          Заявка {{ uiStore.lastChange.requestNumber }} • Изменение применено мгновенно
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="wf-btn-secondary !py-1.5 !px-3 text-xs"
          @click="$emit('undo')"
        >
          Отменить изменение
        </button>
        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#25224D] text-xs"
          aria-label="Скрыть уведомление"
          @click="uiStore.clearUndo()"
        >
          ✕
        </button>
      </div>
    </div>

    <!-- Красный баннер конфликта 409 / ошибки 500 с rollback (экран 3.05) -->
    <div
      v-if="uiStore.conflictError"
      role="alert"
      class="wf-card border-rose-500/50 bg-rose-950/30 p-4 space-y-3"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-1">
          <div class="text-sm font-semibold text-rose-400">
            {{ uiStore.conflictError.title }}
          </div>
          <p class="text-xs sm:text-sm text-slate-200">
            {{ uiStore.conflictError.description }}
          </p>
        </div>
        <button
          type="button"
          class="p-1 rounded-lg text-slate-400 hover:text-white text-xs"
          aria-label="Закрыть предупреждение"
          @click="uiStore.clearConflictError()"
        >
          ✕
        </button>
      </div>

      <div>
        <button
          type="button"
          class="wf-btn-secondary !py-1.5 !px-3 text-xs"
          @click="$emit('reloadRequest', uiStore.conflictError.requestId)"
        >
          Обновить заявку
        </button>
      </div>
    </div>

    <!-- Плашка успешной отправки комментария (экран 3.08) -->
    <div
      v-if="uiStore.commentSuccessNotice"
      role="status"
      class="wf-card border-emerald-500/40 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-300 flex items-center justify-between"
    >
      <span>✓ {{ uiStore.commentSuccessNotice }}</span>
    </div>
  </div>
</template>

