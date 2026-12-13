<script setup lang="ts">
import type { RawApiRequest, SupportRequest, RequestStatus, RequestPriority } from '~/types/request'
import { normalizeRequest, formatHttpError } from '~/utils/normalizeRequest'
import { STATUS_LABELS, PRIORITY_LABELS } from '~/utils/mockRequests'
import { useRequestUiStore } from '~/stores/requestUi'

const route = useRoute()
const { lookups } = useRequests()
const uiStore = useRequestUiStore()

const simulateGetError = ref<string>('')
const simulatePatchError = ref<string>('')
const simulateCommentError = ref<string>('')

const { data: rawRequest, pending, error, refresh } = useFetch<RawApiRequest>(
  () => `/api/requests/${route.params.id}`,
  {
    query: computed(() => ({
      simulateError: simulateGetError.value || undefined
    })),
    watch: [simulateGetError]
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
const editAssigneeId = ref<string>('unassigned')

watch(localRequest, (val) => {
  if (val) {
    editStatus.value = val.status
    editPriority.value = val.priority
    editAssigneeId.value = val.assigneeId
  }
}, { immediate: true })

const detailErrorText = computed(() => (error.value ? formatHttpError(error.value) : null))

const applyOptimisticField = async (
  field: 'priority' | 'status',
  newValue: RequestPriority | RequestStatus
) => {
  if (!localRequest.value) return
  const req = localRequest.value
  const prevValue = req[field]
  if (prevValue === newValue) return

  if (field === 'priority') {
    req.priority = newValue as RequestPriority
    editPriority.value = newValue as RequestPriority
  } else {
    req.status = newValue as RequestStatus
    editStatus.value = newValue as RequestStatus
  }

  const labelText =
    field === 'priority'
      ? `Приоритет изменён на «${PRIORITY_LABELS[newValue as RequestPriority]}»`
      : `Статус изменён на «${STATUS_LABELS[newValue as RequestStatus]}»`

  uiStore.recordChange({
    requestId: req.id,
    requestNumber: req.number,
    field,
    prevValue,
    nextValue: newValue,
    labelText
  })

  try {
    const queryParam = simulatePatchError.value ? `?simulateError=${simulatePatchError.value}` : ''
    const updated = await $fetch<RawApiRequest>(`/api/requests/${req.id}${queryParam}`, {
      method: 'PATCH',
      body: { [field]: newValue }
    })
    localRequest.value = normalizeRequest(updated, lookups.value)
  } catch (err: unknown) {
    if (field === 'priority') {
      req.priority = prevValue as RequestPriority
      editPriority.value = prevValue as RequestPriority
    } else {
      req.status = prevValue as RequestStatus
      editStatus.value = prevValue as RequestStatus
    }

    const statusCode = (err as { statusCode?: number })?.statusCode
    uiStore.showRollbackError({
      requestId: req.id,
      title: 'Изменение не сохранено',
      description:
        statusCode === 409
          ? 'Заявка была изменена другим сотрудником. Приоритет и статус восстановлены. Обновите данные и попробуйте снова.'
          : 'Ошибка сервера (HTTP 500). Приоритет и статус восстановлены. Попробуйте снова.'
    })
  }
}

const handleUndo = async () => {
  const change = uiStore.lastChange
  if (!change) return
  uiStore.clearUndo()
  await applyOptimisticField(change.field, change.prevValue)
  uiStore.clearUndo()
}

const isSavingAll = ref(false)
const handleSaveAllParams = async () => {
  if (!localRequest.value) return
  const req = localRequest.value
  const snapshot = {
    status: req.status,
    priority: req.priority,
    assignee: req.assignee,
    assigneeId: req.assigneeId
  }

  req.status = editStatus.value
  req.priority = editPriority.value
  req.assigneeId = editAssigneeId.value
  req.assignee = lookups.value.users.find(u => u.id === editAssigneeId.value)?.name || 'Не назначен'

  isSavingAll.value = true
  try {
    const queryParam = simulatePatchError.value ? `?simulateError=${simulatePatchError.value}` : ''
    const updated = await $fetch<RawApiRequest>(`/api/requests/${req.id}${queryParam}`, {
      method: 'PATCH',
      body: {
        status: editStatus.value,
        priority: editPriority.value,
        assigneeId: editAssigneeId.value === 'unassigned' ? null : editAssigneeId.value
      }
    })
    localRequest.value = normalizeRequest(updated, lookups.value)
  } catch (err: unknown) {
    req.status = snapshot.status
    req.priority = snapshot.priority
    req.assignee = snapshot.assignee
    req.assigneeId = snapshot.assigneeId
    editStatus.value = snapshot.status
    editPriority.value = snapshot.priority
    editAssigneeId.value = snapshot.assigneeId

    const statusCode = (err as { statusCode?: number })?.statusCode
    uiStore.showRollbackError({
      requestId: req.id,
      title: 'Изменение не сохранено',
      description:
        statusCode === 409
          ? 'Заявка была изменена другим сотрудником. Приоритет и статус восстановлены. Обновите данные и попробуйте снова.'
          : 'Ошибка сервера (HTTP 500). Изменения восстановлены. Попробуйте снова.'
    })
  } finally {
    isSavingAll.value = false
  }
}

const newCommentText = ref('')
const isSendingComment = ref(false)
const commentSendError = ref<string | null>(null)

const handleAddComment = async () => {
  if (!localRequest.value || !newCommentText.value.trim() || isSendingComment.value) return
  isSendingComment.value = true
  commentSendError.value = null

  try {
    const queryParam = simulateCommentError.value ? `?simulateError=${simulateCommentError.value}` : ''
    await $fetch<unknown, string>(`/api/requests/${localRequest.value.id}/comments${queryParam}`, {
  method: 'POST',
  body: { text: newCommentText.value.trim() }
})
    newCommentText.value = ''
    await refresh()
    uiStore.notifyCommentSent()
  } catch {
    commentSendError.value = 'Не удалось отправить комментарий. Повторите попытку'
  } finally {
    isSendingComment.value = false
  }
}
</script>
<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <NuxtLink to="/requests" class="text-sm text-indigo-300 hover:underline inline-flex items-center gap-1">
        ← К списку заявок
      </NuxtLink>

      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="text-slate-400">Режим API:</span>
        <button
          type="button"
          class="px-2.5 py-1 rounded border text-xs transition-colors"
          :class="!simulatePatchError && !simulateCommentError ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-[#1C1A3E] border-[#2E2B5F] text-slate-300'"
          @click="simulatePatchError = ''; simulateCommentError = ''"
        >
          Успех (200)
        </button>
        <button
          type="button"
          class="px-2.5 py-1 rounded border text-xs transition-colors"
          :class="simulatePatchError === '409' ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-[#1C1A3E] border-[#2E2B5F] text-slate-300'"
          @click="simulatePatchError = '409'"
        >
          Конфликт (409)
        </button>
        <button
          type="button"
          class="px-2.5 py-1 rounded border text-xs transition-colors"
          :class="simulatePatchError === '500' ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-[#1C1A3E] border-[#2E2B5F] text-slate-300'"
          @click="simulatePatchError = '500'"
        >
          Ошибка PATCH (500)
        </button>
        <button
          type="button"
          class="px-2.5 py-1 rounded border text-xs transition-colors"
          :class="simulateCommentError === '500' ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-[#1C1A3E] border-[#2E2B5F] text-slate-300'"
          @click="simulateCommentError = simulateCommentError ? '' : '500'"
        >
          {{ simulateCommentError ? '✓ Ошибка комм. вкл' : 'Ошибка комм. (500)' }}
        </button>
      </div>
    </div>

    <RequestActionBanners
      @undo="handleUndo"
      @reload-request="() => { uiStore.clearConflictError(); refresh() }"
    />

    <div v-if="pending && !localRequest" class="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
      <div class="lg:col-span-2 wf-card p-6 space-y-3">
        <div class="h-4 bg-[#2E2B5F] rounded w-28"></div>
        <div class="h-6 bg-[#2E2B5F] rounded w-3/4"></div>
        <div class="h-20 bg-[#2E2B5F] rounded w-full"></div>
      </div>
      <div class="wf-card p-6 space-y-4">
        <div class="h-5 bg-[#2E2B5F] rounded w-1/2"></div>
        <div class="h-10 bg-[#2E2B5F] rounded w-full"></div>
      </div>
    </div>

    <ListStateView
      v-else-if="detailErrorText"
      type="error"
      :message="detailErrorText"
      @retry="simulateGetError = ''; refresh()"
    />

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
              <label for="comment-box" class="block text-xs text-slate-300">Ваш комментарий</label>
              <textarea id="comment-box" v-model="newCommentText" rows="3" placeholder="Введите сообщение..." class="wf-input"></textarea>
              <p v-if="commentSendError" class="text-xs text-rose-400">{{ commentSendError }}</p>
              <div class="flex items-center gap-3">
                <button type="submit" class="wf-btn-primary" :disabled="!newCommentText.trim() || isSendingComment">
                  {{ isSendingComment ? 'Отправляем...' : commentSendError ? 'Повторить отправку' : 'Отправить комментарий' }}
                </button>
                <span v-if="isSendingComment" class="text-xs text-slate-400">Отправляем комментарий...</span>
              </div>
            </form>
          </section>

          <section class="wf-card p-5 sm:p-6 space-y-4">
            <h2 class="text-base font-semibold">История заявки</h2>
            <ol class="relative border-l border-[#383470] ml-2 space-y-5">
              <li v-for="event in localRequest.timeline" :key="event.id" class="ml-5">
                <span class="absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full bg-[#5668F7] ring-4 ring-[#1C1A3E]"></span>
                <div class="text-xs text-slate-400">{{ event.date }} • {{ event.author }}</div>
                <div class="text-sm text-slate-200 mt-0.5">{{ event.text }}</div>
              </li>
            </ol>
          </section>
        </div>

        <aside class="space-y-6">
          <div class="wf-card p-5 sm:p-6 space-y-4">
            <h2 class="text-base font-semibold">Параметры</h2>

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
              <label class="block text-xs text-slate-300 mb-1.5">Статус (мгновенно)</label>
              <select
                :value="editStatus"
                class="wf-input"
                @change="applyOptimisticField('status', ($event.target as HTMLSelectElement).value as RequestStatus)"
              >
                <option v-for="(label, key) in STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
              </select>
            </div>

            <div>
              <label class="block text-xs text-slate-300 mb-1.5">Приоритет (Optimistic Update)</label>
              <select
                :value="editPriority"
                class="wf-input"
                @change="applyOptimisticField('priority', ($event.target as HTMLSelectElement).value as RequestPriority)"
              >
                <option v-for="(label, key) in PRIORITY_LABELS" :key="key" :value="key">{{ label }}</option>
              </select>
            </div>

            <div>
              <label class="block text-xs text-slate-300 mb-1.5">Исполнитель</label>
              <select v-model="editAssigneeId" class="wf-input">
                <option value="unassigned">Не назначен</option>
                <option v-for="user in lookups.users" :key="user.id" :value="user.id">{{ user.name }}</option>
              </select>
            </div>

            <button type="button" class="wf-btn-primary w-full" :disabled="isSavingAll" @click="handleSaveAllParams">
              {{ isSavingAll ? 'Сохраняем...' : 'Сохранить параметры' }}
            </button>
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>
