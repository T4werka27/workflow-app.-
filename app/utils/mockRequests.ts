import type { RequestStatus, RequestPriority, SortOrder } from '~/types/request'

export const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  waiting: 'Ожидает ответа',
  resolved: 'Решена'
}

export const PRIORITY_LABELS: Record<RequestPriority, string> = {
  low: 'Низкий',
  normal: 'Обычный',
  high: 'Высокий',
  critical: 'Критический'
}

export const SORT_LABELS: Record<SortOrder, string> = {
  newest: 'Сначала новые',
  oldest: 'Сначала старые'
}

export const ASSIGNEES = [
  'Алексей Смирнов',
  'Мария Иванова',
  'Дмитрий Козлов',
  'Елена Соколова',
  'Не назначен'
]
