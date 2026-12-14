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

  return {
    id: raw.id,
    number: raw.number || 'REQ-0000',
    title: raw.title?.trim() || 'Без названия',
    isIncomplete: !raw.title?.trim(),
    description: raw.description?.trim() || 'Описание отсутствует',
    client: raw.customerName || customer?.name || 'Клиент не указан',
    assignee: raw.assigneeName || user?.name || 'Не назначен',
    assigneeId: raw.assigneeId || 'unassigned',
    category: raw.categoryName || category?.name || 'Без категории',
    status: raw.status,
    priority: raw.priority,
    resolutionNote: raw.resolutionNote ?? null,
    waitingReason: raw.waitingReason ?? null,
    closedReason: raw.closedReason ?? null,
    createdAt: raw.createdAt,
    timeline: raw.timeline || [],
    comments: raw.comments || []
  }
}

export function formatHttpError(err: unknown): string {
  if (err && typeof err === 'object') {
    const e = err as { statusCode?: number; data?: { message?: string }; message?: string }
    if (e.statusCode === 403) return 'Нет доступа к запрошенному ресурсу (HTTP 403).'
    if (e.statusCode === 429) return 'Слишком много запросов (HTTP 429). Подождите пару секунд.'
    if (e.statusCode === 500) return 'Временная ошибка сервера (HTTP 500).'
    if (e.data?.message) return e.data.message
    if (e.message) return e.message
  }
  return 'Не удалось загрузить данные.'
}
