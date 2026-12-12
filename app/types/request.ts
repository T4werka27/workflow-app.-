export type RequestStatus = 'new' | 'in_progress' | 'waiting' | 'resolved'
export type RequestPriority = 'low' | 'normal' | 'high' | 'critical'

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

export interface SupportRequest {
  id: string
  number: string
  title: string
  description: string
  client: string
  assignee: string
  status: RequestStatus
  priority: RequestPriority
  createdAt: string
  timeline: TimelineEvent[]
  comments: RequestComment[]
}
