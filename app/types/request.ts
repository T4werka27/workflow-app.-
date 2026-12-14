export type RequestStatus = 'new' | 'in_progress' | 'waiting' | 'resolved' | 'closed'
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

export interface UserItem {
  id: string
  name: string
  email: string
  role: 'Client' | 'Operator' | 'Agent' | 'Admin'
  customerId: string | null
  isActive: boolean
}

export interface CustomerItem {
  id: string
  name: string
}

export interface CategoryItem {
  id: string
  name: string
}

export interface RawApiRequest {
  id: string
  number: string
  title?: string | null
  description?: string | null
  customerId?: string | null
  customerName?: string | null
  assigneeId?: string | null
  assigneeName?: string | null
  categoryId?: string | null
  categoryName?: string | null
  status: RequestStatus
  priority: RequestPriority
  resolutionNote?: string | null
  waitingReason?: string | null
  closedReason?: string | null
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
    closedCount?: number
  }
}

export interface SupportRequest {
  id: string
  number: string
  title: string
  isIncomplete: boolean
  description: string
  client: string
  assignee: string
  assigneeId: string
  category: string
  status: RequestStatus
  priority: RequestPriority
  resolutionNote: string | null
  waitingReason: string | null
  closedReason: string | null
  createdAt: string
  timeline: TimelineEvent[]
  comments: RequestComment[]
}
