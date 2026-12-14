<script setup lang="ts">
import type { RawApiRequest, SupportRequest, RequestStatus, RequestPriority } from '~/types/request'
import { normalizeRequest, formatHttpError } from '~/utils/normalizeRequest'
import { STATUS_LABELS, PRIORITY_LABELS } from '~/utils/mockRequests'
import { ALLOWED_STATUS_TRANSITIONS } from '../../../shared/utils/validation'
import { useRequestUiStore } from '~/stores/requestUi'
import { useAuth } from '~/composables/useAuth'

const route = useRoute()
const { user } = useAuth()
const { lookups } = useRequests()
const uiStore = useRequestUiStore()

const simulatePatchError = ref<string>('')

const { data: rawRequest, pending, error, refresh } = useFetch<RawApiRequest>(
  () => `/api/requests/${route.params.id}`
)

const localRequest = ref<SupportRequest | null>(null)

watchEffect(() => {
  if (rawRequest.value) {
    localRequest.value = normalizeRequest(rawRequest.value, lookups.value)
  }
})

const detailErrorText = computed(() => (error.value ? formatHttpError(error.value) : null))
const isClient = computed(() => user.value?.role === 'Client')
const canAssign = computed(() => user.value?.role === 'Operator' || user.value?.role === 'Admin')

const availableNextStatuses = computed<RequestStatus[]>(() => {
  if (!localRequest.value) return []
  return ALLOWED_STATUS_TRANSITIONS[localRequest.value.status] || []
})

const handlePriorityChange = async (newPriority: RequestPriority) => {
  if (!localRequest.value || isClient.value) return
  const req = localRequest.value
  const prevPriority = req.priority
  if (prevPriority === newPriority) return

  req.priority = newPriority
  uiStore.recordChange({
    requestId: req.id,
    requestNumber: req.number,
    field: 'priority',
    prevValue: prevPriority,
    nextValue: newPriority,
    labelText: `Приоритет изменён на «${PRIORITY_LABELS[newPriority]}»`
  })

  try {
    const q = simulatePatchError.value ? `?simulateError=${simulatePatchError.value}` : ''
    await $fetch<unknown, string>(`/api/requests/${req.id}${q}`, {
      method: 'PATCH',
      body: { priority: newPriority }
    })
    await refresh()
  } catch (err: unknown) {
    req.priority = prevPriority
    const statusCode = (err as { statusCode?: number })?.statusCode
    uiStore.showRollbackError({
      requestId: req.id,
      title: 'Изменение не сохранено',
      description:
        statusCode === 409
          ? 'Заявка была изменена другим сотрудником. Приоритет и статус восстановлены. Обновите данные и попробуйте снова.'
          : 'Ошибка сервера. Приоритет восстановлен.'
    })
  }
}

const handleUndo = async () => {
  const change = uiStore.lastChange
  if (!change) return
  uiStore.clearUndo()
  if (change.field === 'priority') {
    await handlePriorityChange(change.prevValue as RequestPriority)
    uiStore.clearUndo()
  }
}

const isAssignModalOpen = ref(false)
const selectedAgentId = ref('')
const assignComment = ref('')
const assignError = ref('')
const isAssigning = ref(false)

const agentsList = computed(() => lookups.value.users.filter(u => u.role === 'Agent' || u.role === 'Operator'))

const openAssignModal = () => {
  assignError.value = ''
  assignComment.value = ''
  selectedAgentId.value = agentsList.value[0]?.id || ''
  isAssignModalOpen.value = true
}

const handleAssignSubmit = async () => {
  if (!localRequest.value) return
  assignError.value = ''
  isAssigning.value = true
  try {
    await $fetch<unknown, string>(`/api/requests/${localRequest.value.id}`, {
      method: 'PATCH',
      body: {
        assigneeId: selectedAgentId.value,
        comment: assignComment.value.trim() || undefined
      }
    })
    isAssignModalOpen.value = false
    await refresh()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string } }
    assignError.value = e?.data?.message || 'Ошибка назначения исполнителя'
  } finally {
    isAssigning.value = false
  }
}

const isStatusModalOpen = ref(false)
const targetStatus = ref<RequestStatus>('in_progress')
const statusReasonText = ref('')
const statusModalError = ref('')
const isChangingStatus = ref(false)

const openStatusModal = (nextStatus?: RequestStatus) => {
  statusModalError.value = ''
  statusReasonText.value = ''
  targetStatus.value = nextStatus || availableNextStatuses.value[0] || 'in_progress'
  isStatusModalOpen.value = true
}

const requiresReason = computed(() => ['resolved', 'waiting', 'closed'].includes(targetStatus.value))

const reasonLabel = computed(() => {
  if (targetStatus.value === 'resolved') return 'Результат решения'
  if (targetStatus.value === 'waiting') return 'Причина ожидания'
  if (targetStatus.value === 'closed') return 'Причина закрытия'
  return 'Комментарий'
})

const handleStatusSubmit = async () => {
  if (!localRequest.value) return
  statusModalError.value = ''

  if (requiresReason.value && statusReasonText.value.trim().length < 3) {
    statusModalError.value = `Укажите ${reasonLabel.value.toLowerCase()}`
    return
  }

  isChangingStatus.value = true
  try {
    const body: Record<string, string> = { status: targetStatus.value }
    if (targetStatus.value === 'resolved') body.resolutionNote = statusReasonText.value.trim()
    if (targetStatus.value === 'waiting') body.waitingReason = statusReasonText.value.trim()
    if (targetStatus.value === 'closed') body.closedReason = statusReasonText.value.trim()

    await $fetch<unknown, string>(`/api/requests/${localRequest.value.id}`, {
      method: 'PATCH',
      body
    })
    isStatusModalOpen.value = false
    await refresh()
  } catch (err: unknown) {
    const e = err as { data?: { message?: string } }
    statusModalError.value = e?.data?.message || 'Недопустимый переход статуса'
  } finally {
    isChangingStatus.value = false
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
    await $fetch<unknown, string>(`/api/comments/${localRequest.value.id}`, {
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

      <div v-if="!isClient" class="flex items-center gap-2 text-xs">
        <span class="text-slate-400">PATCH режим:</span>
        <button
          type="button"
          class="px-2.5 py-1 rounded border text-xs"
          :class="!simulatePatchError ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-[#1C1A3E] border-[#2E2B5F] text-slate-300'"
          @click="simulatePatchError = ''"
        >200 OK</button>
        <button
          type="button"
          class="px-2.5 py-1 rounded border text-xs"
          :class="simulatePatchError === '409' ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-[#1C1A3E] border-[#2E2B5F] text-slate-300'"
          @click="simulatePatchError = '409'"
        >409 Conflict</button>
      </div>
    </div>

    <RequestActionBanners @undo="handleUndo" @reload-request="() => { uiStore.clearConflictError(); refresh() }" />

    <div v-if="pending && !localRequest" class="wf-card p-6 text-sm text-slate-400">Загрузка заявки из PostgreSQL...</div>

    <ListStateView v-else-if="detailErrorText" type="error" :message="detailErrorText" @retry="refresh()" />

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
          Компания: <span class="text-slate-200">{{ localRequest.client }}</span> • Создана: {{ localRequest.createdAt }}
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <section class="wf-card p-5 sm:p-6 space-y-3">
            <h2 class="text-base font-semibold">Описание проблемы</h2>
            <p class="text-sm text-slate-300 leading-relaxed break-words">{{ localRequest.description }}</p>

            <div v-if="localRequest.resolutionNote" class="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200">
              <strong>Результат решения:</strong> {{ localRequest.resolutionNote }}
            </div>
            <div v-if="localRequest.waitingReason" class="p-3 rounded-lg bg-purple-950/30 border border-purple-500/30 text-xs text-purple-200">
              <strong>Причина ожидания:</strong> {{ localRequest.waitingReason }}
            </div>
            <div v-if="localRequest.closedReason" class="p-3 rounded-lg bg-slate-800/60 border border-slate-600 text-xs text-slate-200">
              <strong>Причина закрытия:</strong> {{ localRequest.closedReason }}
            </div>
          </section>

          <section class="wf-card p-5 sm:p-6 space-y-5">
            <h2 class="text-base font-semibold">Комментарии ({{ localRequest.comments.length }})</h2>
            <div v-if="localRequest.comments.length === 0" class="text-sm text-slate-400">Комментариев пока нет.</div>
            <div v-else class="space-y-4">
              <div v-for="comment in localRequest.comments" :key="comment.id" class="p-4 rounded-lg bg-[#151332] border border-[#2E2B5F] space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span class="font-semibold text-indigo-300">{{ comment.author }} ({{ comment.role }})</span>
                  <span class="text-slate-400">{{ comment.date }}</span>
                </div>
                <p class="text-sm text-slate-200 break-words">{{ comment.text }}</p>
              </div>
            </div>

            <form class="space-y-3 pt-2 border-t border-[#2E2B5F]" @submit.prevent="handleAddComment">
              <label for="comment-box" class="block text-xs text-slate-300">Ваш комментарий</label>
              <textarea id="comment-box" v-model="newCommentText" rows="3" placeholder="Введите сообщение..." class="wf-input"></textarea>
              <p v-if="commentSendError" class="text-xs text-rose-400">{{ commentSendError }}</p>
              <button type="submit" class="wf-btn-primary" :disabled="!newCommentText.trim() || isSendingComment">
                {{ isSendingComment ? 'Отправляем...' : 'Отправить комментарий' }}
              </button>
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
                <span class="text-slate-200 font-medium text-right">{{ localRequest.client }}</span>
              </div>
              <div class="flex justify-between gap-2">
                <span class="text-slate-400">Категория:</span>
                <span class="text-slate-200 font-medium text-right">{{ localRequest.category }}</span>
              </div>
              <div class="flex justify-between gap-2">
                <span class="text-slate-400">Исполнитель:</span>
                <span class="text-slate-200 font-medium text-right">{{ localRequest.assignee }}</span>
              </div>
            </div>

            <template v-if="!isClient">
              <div>
                <label class="block text-xs text-slate-300 mb-1.5">Приоритет (Optimistic Update)</label>
                <select
                  :value="localRequest.priority"
                  class="wf-input"
                  @change="handlePriorityChange(($event.target as HTMLSelectElement).value as RequestPriority)"
                >
                  <option v-for="(label, key) in PRIORITY_LABELS" :key="key" :value="key">{{ label }}</option>
                </select>
              </div>

              <div v-if="availableNextStatuses.length > 0" class="space-y-2 pt-2 border-t border-[#2E2B5F]">
                <div class="text-xs text-slate-300">Перевести в статус:</div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="st in availableNextStatuses"
                    :key="st"
                    type="button"
                    class="wf-btn-secondary !py-1.5 !px-3 text-xs"
                    @click="openStatusModal(st)"
                  >
                    {{ STATUS_LABELS[st] }}
                  </button>
                </div>
              </div>

              <button
                v-if="canAssign"
                type="button"
                class="wf-btn-primary w-full"
                @click="openAssignModal"
              >
                Назначить исполнителя
              </button>
            </template>
          </div>
        </aside>
      </div>
    </template>
    <Teleport to="body">
      <div v-if="isAssignModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" @click.self="isAssignModalOpen = false">
        <div class="wf-card w-full max-w-md p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-[#2E2B5F] pb-3">
            <h2 class="text-lg font-bold">Назначить исполнителя</h2>
            <button type="button" class="text-slate-400 hover:text-white" @click="isAssignModalOpen = false">✕</button>
          </div>

          <form class="space-y-4" @submit.prevent="handleAssignSubmit">
            <div>
              <label class="block text-xs text-slate-300 mb-1.5">Сотрудник</label>
              <select v-model="selectedAgentId" class="wf-input">
                <option v-for="ag in agentsList" :key="ag.id" :value="ag.id">
                  {{ ag.name }}{{ !ag.isActive ? ' (деактивирован)' : '' }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-xs text-slate-300 mb-1.5">Комментарий</label>
              <textarea v-model="assignComment" rows="2" placeholder="Передал задачу в работу..." class="wf-input"></textarea>
            </div>

            <p v-if="assignError" class="text-xs text-rose-400">{{ assignError }}</p>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" class="wf-btn-secondary" @click="isAssignModalOpen = false">Отмена</button>
              <button type="submit" class="wf-btn-primary" :disabled="isAssigning">
                {{ isAssigning ? 'Назначаем...' : 'Назначить' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div v-if="isStatusModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" @click.self="isStatusModalOpen = false">
        <div class="wf-card w-full max-w-md p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-[#2E2B5F] pb-3">
            <h2 class="text-lg font-bold">
              {{ targetStatus === 'resolved' ? 'Зафиксировать решение' : targetStatus === 'closed' ? 'Закрыть заявку' : 'Изменить статус' }}
            </h2>
            <button type="button" class="text-slate-400 hover:text-white" @click="isStatusModalOpen = false">✕</button>
          </div>

          <form class="space-y-4" @submit.prevent="handleStatusSubmit">
            <div>
              <label class="block text-xs text-slate-300 mb-1.5">Новый статус</label>
              <select v-model="targetStatus" class="wf-input">
                <option v-for="st in availableNextStatuses" :key="st" :value="st">
                  {{ STATUS_LABELS[st] }}
                </option>
              </select>
            </div>

            <div v-if="requiresReason">
              <label class="block text-xs text-slate-300 mb-1.5">{{ reasonLabel }} *</label>
              <textarea v-model="statusReasonText" rows="3" placeholder="Опишите подробно..." class="wf-input"></textarea>
            </div>

            <p v-if="statusModalError" class="text-xs text-rose-400">{{ statusModalError }}</p>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" class="wf-btn-secondary" @click="isStatusModalOpen = false">Отмена</button>
              <button type="submit" class="wf-btn-primary" :disabled="isChangingStatus">
                {{ isChangingStatus ? 'Сохраняем...' : 'Подтвердить' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>
