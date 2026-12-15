export interface ParsedApiError {
  statusCode: number
  message: string
  isAuthExpired: boolean
  isConflict: boolean
  isServerError: boolean
}

export function parseApiError(err: unknown): ParsedApiError {
  const e = (err && typeof err === 'object' ? err : {}) as {
    statusCode?: number
    status?: number
    data?: { message?: string; statusCode?: number }
    message?: string
  }

  const code = e.statusCode || e.status || e.data?.statusCode || 500

  if (code === 401) {
    return {
      statusCode: 401,
      message: 'Сессия истекла. Войдите снова, чтобы продолжить работу.',
      isAuthExpired: true,
      isConflict: false,
      isServerError: false
    }
  }

  if (code === 409) {
    return {
      statusCode: 409,
      message: e.data?.message || 'Заявка была изменена другим сотрудником. Данные восстановлены.',
      isAuthExpired: false,
      isConflict: true,
      isServerError: false
    }
  }

  return {
    statusCode: code,
    message: e.data?.message || 'Не удалось сохранить изменения. Данные не потеряны. Попробуйте ещё раз.',
    isAuthExpired: false,
    isConflict: false,
    isServerError: code >= 500
  }
}
