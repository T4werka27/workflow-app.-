import { defineStore } from 'pinia'
import type { RequestStatus, RequestPriority } from '~/types/request'

export interface LastChangeSnapshot {
  requestId: string
  requestNumber: string
  field: 'status' | 'priority'
  prevValue: RequestStatus | RequestPriority
  nextValue: RequestStatus | RequestPriority
  labelText: string
}

export interface ConflictErrorBanner {
  requestId: string
  title: string
  description: string
}

export const useRequestUiStore = defineStore('requestUi', () => {
  // Последнее изменение для кнопки Undo (экраны 3.03 и 3.04)
  const lastChange = ref<LastChangeSnapshot | null>(null)

  // Баннер конфликта / ошибки с rollback (экран 3.05)
  const conflictError = ref<ConflictErrorBanner | null>(null)

  // Плашка успешной отправки комментария (экран 3.08)
  const commentSuccessNotice = ref<string | null>(null)

  const recordChange = (snapshot: LastChangeSnapshot) => {
    conflictError.value = null
    lastChange.value = snapshot
  }

  const clearUndo = () => {
    lastChange.value = null
  }

  const showRollbackError = (banner: ConflictErrorBanner) => {
    lastChange.value = null
    conflictError.value = banner
  }

  const clearConflictError = () => {
    conflictError.value = null
  }

  const notifyCommentSent = () => {
    commentSuccessNotice.value = 'Комментарий отправлен'
    setTimeout(() => {
      commentSuccessNotice.value = null
    }, 3500)
  }

  return {
    lastChange,
    conflictError,
    commentSuccessNotice,
    recordChange,
    clearUndo,
    showRollbackError,
    clearConflictError,
    notifyCommentSent
  }
})
