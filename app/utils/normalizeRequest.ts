import type {
  RawApiRequest,
  SupportRequest,
  UserItem,
  CustomerItem,
  CategoryItem
} from '~/types/request'

export interface LookupMaps {
  users: UserItem[]
  customers: CustomerItem[]
  categories: CategoryItem[]
}

export function normalizeRequest(raw: RawApiRequest, lookups: LookupMaps): SupportRequest {
  const user = lookups.users.find(u => u.id === raw.assigneeId)
  const customer = lookups.customers.find(c => c.id === raw.customerId)
  const category = lookups.categories.find(cat => cat.id === raw.categoryId)

  const hasMissingFields = !raw.title?.trim() || !raw.customerId

  const formattedDate = new Date(raw.createdAt).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return {
    id: raw.id,
    number: raw.number || 'REQ-0000',
    title: raw.title?.trim() || 'Без названия',
    isIncomplete: hasMissingFields,
    description: raw.description?.trim() || 'Описание отсутствует',
    client: customer?.name || 'Клиент не указан',
    assignee: user?.name || 'Не назначен',
    assigneeId: raw.assigneeId || 'unassigned',
    category: category?.name || 'Без категории',
    status: raw.status,
    priority: raw.priority,
    createdAt: formattedDate,
    timeline: raw.timeline || [],
    comments: raw.comments || []
  }
}

export function formatHttpError(err: unknown): string {
  if (err && typeof err === 'object') {
    const e = err as { statusCode?: number; data?: { message?: string }; message?: string }
    if (e.statusCode === 429) {
      return 'Слишком много запросов (HTTP 429). Подождите пару секунд и повторите попытку.'
    }
    if (e.statusCode === 500) {
      return 'Временная ошибка сервера (HTTP 500). Попробуйте обновить данные.'
    }
    if (e.data?.message) return e.data.message
    if (e.message) return e.message
  }
  return 'Не удалось загрузить данные. Проверьте соединение и повторите запрос.'
}
