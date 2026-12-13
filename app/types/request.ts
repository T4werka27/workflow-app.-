export type RequestStatus = 'new' | 'in_progress' | 'waiting' | 'resolved'
export type RequestPriority = 'low' | 'normal' | 'high' | 'critical'
export type SortOrder = 'newest' | 'oldest'

export interface TimelineEvent {
  id: string
  date: string
  text: string
  author: string
}

export interface RequestComment {
  id: string
  author: string
  role: string
  date: string
  text: string
}

// Справочники из API (/api/users, /api/customers, /api/categories)
export interface UserItem {
  id: string
  name: string
  role: string
}

export interface CustomerItem {
  id: string
  name: string
}

export interface CategoryItem {
  id: string
  name: string
}

// Сырая модель заявки, приходящая с GET /api/requests
export interface RawApiRequest {
  id: string
  number: string
  title?: string | null
  description?: string | null
  customerId?: string | null
  assigneeId?: string | null
  categoryId?: string | null
  status: RequestStatus
  priority: RequestPriority
  createdAt: string
  timeline: TimelineEvent[]
  comments: RequestComment[]
}

export interface RequestsApiResponse {
  items: RawApiRequest[]
  total: number
  page: number
  limit: number
  totalPages: number
  stats: {
    newCount: number
    inProgressCount: number
    waitingCount: number
    resolvedCount: number
  }
}

// Нормализованная модель для UI-компонентов
export interface SupportRequest {
  id: string
  number: string
  title: string
  isIncomplete: boolean // true, если отсутствуют необязательные поля (экран 2.06)
  description: string
  client: string
  assignee: string
  assigneeId: string
  category: string
  status: RequestStatus
  priority: RequestPriority
  createdAt: string
  timeline: TimelineEvent[]
  comments: RequestComment[]
}
