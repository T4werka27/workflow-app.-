<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '~/types/request'
import { STATUS_LABELS, PRIORITY_LABELS, ASSIGNEES } from '~/utils/mockRequests'

const route = useRoute()
const { requests, updateRequestParams, addComment } = useRequests()

const currentRequest = computed(() =>
  requests.value.find(r => r.id === String(route.params.id))
)

const editStatus = ref<RequestStatus>('new')
const editPriority = ref<RequestPriority>('normal')
const editAssignee = ref('')
const newCommentText = ref('')
const isSavedNotice = ref(false)

watchEffect(() => {
  if (currentRequest.value) {
    editStatus.value = currentRequest.value.status
    editPriority.value = currentRequest.value.priority
    editAssignee.value = currentRequest.value.assignee
  }
})

const handleSaveParams = () => {
  if (!currentRequest.value) return
  updateRequestParams(currentRequest.value.id, {
    status: editStatus.value,
    priority: editPriority.value,
    assignee: editAssignee.value
  })
  isSavedNotice.value = true
  setTimeout(() => {
    isSavedNotice.value = false
  }, 2000)
}

const handleAddComment = () => {
  if (!currentRequest.value || !newCommentText.value.trim()) return
  addComment(currentRequest.value.id, newCommentText.value)
  newCommentText.value = ''
}
</script>

<template>
  <div v-if="currentRequest" class="space-y-6">
    <!-- Хлебные крошки и шапка -->
    <div class="space-y-2">
      <NuxtLink to="/requests" class="text-sm text-indigo-300 hover:underline inline-flex items-center gap-1">
        ← Назад к списку заявок
      </NuxtLink>
      <div class="flex flex-wrap items-center gap-3">
        <span class="font-mono text-sm px-2.5 py-1 rounded bg-[#1C1A3E] border border-[#2E2B5F] text-indigo-300">
          {{ currentRequest.number }}
        </span>
        <UiBadge type="status" :value="currentRequest.status" />
        <UiBadge type="priority" :value="currentRequest.priority" />
      </div>
      <h1 class="text-xl sm:text-2xl font-bold">{{ currentRequest.title }}</h1>
      <p class="text-xs sm:text-sm text-slate-400">
        Клиент: <span class="text-slate-200">{{ currentRequest.client }}</span> • Создана: {{ currentRequest.createdAt }}
      </p>
    </div>

    <!-- Двухколоночная сетка -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Левая колонка: описание, комментарии и timeline -->
      <div class="lg:col-span-2 space-y-6">
        <section class="wf-card p-5 sm:p-6 space-y-3">
          <h2 class="text-base font-semibold">Описание проблемы</h2>
          <p class="text-sm text-slate-300 leading-relaxed">{{ currentRequest.description }}</p>
        </section>

        <!-- Комментарии -->
        <section class="wf-card p-5 sm:p-6 space-y-5">
          <h2 class="text-base font-semibold">Комментарии ({{ currentRequest.comments.length }})</h2>

          <div v-if="currentRequest.comments.length === 0" class="text-sm text-slate-400">
            Комментариев пока нет. Напишите первый ответ ниже.
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="comment in currentRequest.comments"
              :key="comment.id"
              class="p-4 rounded-lg bg-[#151332] border border-[#2E2B5F] space-y-1.5"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="font-semibold text-indigo-300">{{ comment.author }}</span>
                <span class="text-slate-400">{{ comment.date }}</span>
              </div>
              <p class="text-sm text-slate-200">{{ comment.text }}</p>
            </div>
          </div>

          <form class="space-y-3 pt-2 border-t border-[#2E2B5F]" @submit.prevent="handleAddComment">
            <label for="comment-box" class="block text-xs text-slate-300">Добавить комментарий</label>
            <textarea
              id="comment-box"
              v-model="newCommentText"
              rows="3"
              placeholder="Введите сообщение для клиента или команды..."
              class="wf-input"
            ></textarea>
            <button type="submit" class="wf-btn-primary" :disabled="!newCommentText.trim()">
              Отправить комментарий
            </button>
          </form>
        </section>

        <!-- Timeline (История изменений) -->
        <section class="wf-card p-5 sm:p-6 space-y-4">
          <h2 class="text-base font-semibold">История заявки (Timeline)</h2>
          <ol class="relative border-l border-[#383470] ml-2 space-y-5">
            <li v-for="event in currentRequest.timeline" :key="event.id" class="ml-5">
              <span class="absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full bg-[#5668F7] ring-4 ring-[#1C1A3E]"></span>
              <div class="text-xs text-slate-400">{{ event.date }} • {{ event.author }}</div>
              <div class="text-sm text-slate-200 mt-0.5">{{ event.text }}</div>
            </li>
          </ol>
        </section>
      </div>

      <!-- Правая колонка: параметры заявки -->
      <aside class="space-y-6">
        <div class="wf-card p-5 sm:p-6 space-y-4">
          <h2 class="text-base font-semibold">Параметры заявки</h2>

          <div>
            <label class="block text-xs text-slate-300 mb-1.5">Статус</label>
            <select v-model="editStatus" class="wf-input">
              <option v-for="(label, key) in STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs text-slate-300 mb-1.5">Приоритет</label>
            <select v-model="editPriority" class="wf-input">
              <option v-for="(label, key) in PRIORITY_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs text-slate-300 mb-1.5">Исполнитель</label>
            <select v-model="editAssignee" class="wf-input">
              <option v-for="person in ASSIGNEES" :key="person" :value="person">{{ person }}</option>
            </select>
          </div>

          <button type="button" class="wf-btn-primary w-full" @click="handleSaveParams">
            Сохранить изменения
          </button>

          <p v-if="isSavedNotice" class="text-xs text-emerald-400 text-center">
            ✓ Изменения сохранены и добавлены в историю
          </p>
        </div>
      </aside>
    </div>
  </div>

  <!-- Если ID не найден -->
  <div v-else class="wf-card p-10 text-center space-y-4">
    <h1 class="text-xl font-bold">Заявка не найдена</h1>
    <p class="text-sm text-slate-400">Возможно, она была удалена или указан неверный адрес.</p>
    <NuxtLink to="/requests" class="wf-btn-primary">Вернуться к списку</NuxtLink>
  </div>
</template>
