export type UserRole = 'Client' | 'Operator' | 'Agent' | 'Admin'

export type RequestStatus = 'new' | 'in_progress' | 'waiting' | 'resolved' | 'closed'
export type RequestPriority = 'low' | 'normal' | 'high' | 'critical'
export type SortOrder = 'newest' | 'oldest'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  customerId: string | null
  customerName: string | null
  isActive: boolean
}

export interface TimelineItem {
  id: string
  date: string
  text: string
  author: string
}

export interface CommentItem {
  id: string
  author: string
  role: string
  date: string
  text: string
}

export interface RequestDTO {
  id: string
  number: string
  title: string
  description: string
  customerId: string
  customerName: string
  assigneeId: string | null
  assigneeName: string
  categoryId: string
  categoryName: string
  status: RequestStatus
  priority: RequestPriority
  resolutionNote: string | null
  waitingReason: string | null
  closedReason: string | null
  createdAt: string
  timeline: TimelineItem[]
  comments: CommentItem[]
}
