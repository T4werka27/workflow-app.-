<script setup lang="ts">
import type { RequestPriority } from '~/types/request'
import { ASSIGNEES, PRIORITY_LABELS } from '~/utils/mockRequests'

const props = defineProps<{ isOpen: boolean }>()
const emit = defineEmits<{
  close: []
  submit: [payload: { title: string; description: string; client: string; priority: RequestPriority; assignee: string }]
}>()

const titleInput = ref<HTMLInputElement | null>(null)
const title = ref('')
const client = ref('')
const description = ref('')
const priority = ref<RequestPriority>('normal')
const assignee = ref<string>(ASSIGNEES[0] ?? 'Не назначен')

watch(() => props.isOpen, async (open) => {
  if (open) {
    await nextTick()
    titleInput.value?.focus()
  }
})

const handleSubmit = () => {
  if (!title.value.trim()) return
  emit('submit', {
    title: title.value.trim(),
    description: description.value.trim() || 'Описание не указано',
    client: client.value.trim() || 'Внутренний запрос',
    priority: priority.value,
    assignee: assignee.value
  })
  title.value = ''
  client.value = ''
  description.value = ''
  priority.value = 'normal'
  emit('close')
}
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-title"
    @keydown.esc="emit('close')"
    @click.self="emit('close')"
  >
    <div class="wf-card w-full max-w-lg p-6 space-y-5 shadow-2xl">
      <div class="flex items-center justify-between">
        <h2 id="modal-title" class="text-lg font-semibold">Новая заявка</h2>
        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#25224D]"
          aria-label="Закрыть окно"
          @click="emit('close')"
        >
          ✕
        </button>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label class="block text-xs text-slate-300 mb-1.5">Тема заявки *</label>
          <input ref="titleInput" v-model="title" type="text" required placeholder="Например: Не открывается отчёт" class="wf-input" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs text-slate-300 mb-1.5">Приоритет</label>
            <select v-model="priority" class="wf-input">
              <option v-for="(label, key) in PRIORITY_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-slate-300 mb-1.5">Исполнитель</label>
            <select v-model="assignee" class="wf-input">
              <option v-for="person in ASSIGNEES" :key="person" :value="person">{{ person }}</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs text-slate-300 mb-1.5">Клиент / Отдел</label>
          <input v-model="client" type="text" placeholder="ООО «Компания»" class="wf-input" />
        </div>

        <div>
          <label class="block text-xs text-slate-300 mb-1.5">Подробное описание</label>
          <textarea v-model="description" rows="3" placeholder="Опишите суть проблемы..." class="wf-input"></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button type="button" class="wf-btn-secondary" @click="emit('close')">Отмена</button>
          <button type="submit" class="wf-btn-primary" :disabled="!title.trim()">Создать заявку</button>
        </div>
      </form>
    </div>
  </div>
</template>
