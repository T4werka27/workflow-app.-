<script setup lang="ts">
import type { RawApiRequest, SupportRequest, RequestStatus, RequestPriority } from '~/types/request'
import { normalizeRequest, formatHttpError } from '~/utils/normalizeRequest'
import { STATUS_LABELS, PRIORITY_LABELS, ASSIGNEES } from '~/utils/mockRequests'

const route = useRoute()
const { lookups, updateRequestParams, addComment } = useRequests()

const simulateDetailError = ref<string>('')

const { data: rawRequest, pending, error, refresh } = useFetch<RawApiRequest>(
  () => `/api/requests/${route.params.id}`,
  {
    query: computed(() => ({
      simulateError: simulateDetailError.value || undefined
    })),
    watch: [simulateDetailError]
  }
)

const localRequest = ref<SupportRequest | null>(null)

watchEffect(() => {
  if (rawRequest.value) {
    localRequest.value = normalizeRequest(rawRequest.value, lookups.value)
  }
})

const editStatus = ref<RequestStatus>('new')
const editPriority = ref<RequestPriority>('normal')
const editAssignee = ref('')
const newCommentText = ref('')
const isSavedNotice = ref(false)

watch(localRequest, (val) => {
  if (val) {
    editStatus.value = val.status
    editPriority.value = val.priority
    editAssignee.value = val.assignee
  }
}, { immediate: true })

const detailErrorText = computed(() => (error.value ? formatHttpError(error.value) : null))

const handleSaveParams = () => {
  if (!localRequest.value) return
  updateRequestParams(localRequest.value, {
    status: editStatus.value,
    priority: editPriority.value,
    assignee: editAssignee.value
  })
  isSavedNotice.value = true
  setTimeout(() => { isSavedNotice.value = false }, 2000)
}

const handleAddComment = () => {
  if (!localRequest.value || !newCommentText.value.trim()) return
  addComment(localRequest.value, newCommentText.value)
  newCommentText.value = ''
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <NuxtLink to="/requests" class="text-sm text-indigo-300 hover:underline inline-flex items-center gap-1">
        ← Назад к списку заявок
      </NuxtLink>

      <!-- Тест состояний карточки (экраны 2.07 и 2.08) -->
      <div class="flex items-center gap-2 text-xs">
        <span class="text-slate-400">Тест API:</span>
        <button type="button" class="wf-btn-secondary !py-1 !px-2.5 text-xs" @click="simulateDetailError = '500'">
          Ошибка 500
        </button>
        <button type="button" class="wf-btn-secondary !py-1 !px-2.5 text-xs" @click="simulateDetailError = ''; refresh()">
          Повторить
        </button>
      </div>
    </div>

    <!-- Skeleton загрузки карточки (экран 2.07) -->
    <div v-if="pending" class="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
      <div class="lg:col-span-2 space-y-6">
        <div class="wf-card p-6 space-y-3">
          <div class="h-4 bg-[#2E2B5F] rounded w-28"></div>
          <div class="h-6 bg-[#2E2B5F] rounded w-3/4"></div>
          <div class="h-20 bg-[#2E2B5F] rounded w-full"></div>
        </div>
      </div>
      <div class="wf-card p-6 space-y-4">
        <div class="h-5 bg-[#2E2B5F] rounded w-1/2"></div>
        <div class="h-10 bg-[#2E2B5F] rounded w-full"></div>
        <div class="h-10 bg-[#2E2B5F] rounded w-full"></div>
      </div>
    </div>

    <!-- Ошибка загрузки карточки (экран 2.08) -->
    <ListStateView
      v-else-if="detailErrorText"
      type="error"
      :message="detailErrorText"
      @retry="simulateDetailError = ''; refresh()"
    />

    <!-- Контент заявки (экран 2.05) -->
    <template v-else-if="localRequest">
      <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-3">
          <span class="font-mono text-sm px-2.5 py-1 rounded bg-[#1C1A3E] border border-[#2E2B5F] text-indigo-300">
            {{ localRequest.number }}
          </span>
          <UiBadge type="status" :value="localRequest.status" />
          <UiBadge type="priority" :value="localRequest.priority" />
        </div>
        <h1 class="text-xl sm:text-2xl font-bold break-words">{{ localRequest.title }}</h1>
        <p class="text-xs sm:text-sm text-slate-400">
          Клиент: <span class="text-slate-200">{{ localRequest.client }}</span> • Создана: {{ localRequest.createdAt }}
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <section class="wf-card p-5 sm:p-6 space-y-3">
            <h2 class="text-base font-semibold">Описание проблемы</h2>
            <p class="text-sm text-slate-300 leading-relaxed break-words">{{ localRequest.description }}</p>
          </section>

          <section class="wf-card p-5 sm:p-6 space-y-5">
            <h2 class="text-base font-semibold">Комментарии ({{ localRequest.comments.length }})</h2>
            <div v-if="localRequest.comments.length === 0" class="text-sm text-slate-400">
              Комментариев пока нет. Напишите первый ответ ниже.
            </div>
            <div v-else class="space-y-4">
              <div
                v-for="comment in localRequest.comments"
                :key="comment.id"
                class="p-4 rounded-lg bg-[#151332] border border-[#2E2B5F] space-y-1.5"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span class="font-semibold text-indigo-300">{{ comment.author }}</span>
                  <span class="text-slate-400">{{ comment.date }}</span>
                </div>
                <p class="text-sm text-slate-200 break-words">{{ comment.text }}</p>
              </div>
            </div>

            <form class="space-y-3 pt-2 border-t border-[#2E2B5F]" @submit.prevent="handleAddComment">
              <label for="comment-box" class="block text-xs text-slate-300">Добавить комментарий</label>
              <textarea id="comment-box" v-model="newCommentText" rows="3" placeholder="Введите сообщение..." class="wf-input"></textarea>
              <button type="submit" class="wf-btn-primary" :disabled="!newCommentText.trim()">
                Отправить комментарий
              </button>
            </form>
          </section>

          <section class="wf-card p-5 sm:p-6 space-y-4">
            <h2 class="text-base font-semibold">История заявки (Timeline)</h2>
            <ol class="relative border-l border-[#383470] ml-2 space-y-5">
              <li v-for="event in localRequest.timeline" :key="event.id" class="ml-5">
                <span class="absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full bg-[#5668F7] ring-4 ring-[#1C1A3E]"></span>
                <div class="text-xs text-slate-400">{{ event.date }} • {{ event.author }}</div>
                <div class="text-sm text-slate-200 mt-0.5">{{ event.text }}</div>
              </li>
            </ol>
          </section>
        </div>

        <!-- Правая колонка: Параметры, Клиент и Категория (экран 2.05) -->
        <aside class="space-y-6">
          <div class="wf-card p-5 sm:p-6 space-y-4">
            <h2 class="text-base font-semibold">Параметры заявки</h2>

            <div class="p-3 rounded-lg bg-[#151332] border border-[#2E2B5F] space-y-2 text-xs">
              <div class="flex justify-between gap-2">
                <span class="text-slate-400">Клиент:</span>
                <span class="text-slate-200 font-medium text-right break-words">{{ localRequest.client }}</span>
              </div>
              <div class="flex justify-between gap-2">
                <span class="text-slate-400">Категория:</span>
                <span class="text-slate-200 font-medium text-right break-words">{{ localRequest.category }}</span>
              </div>
            </div>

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
    </template>
  </div>
</template>
