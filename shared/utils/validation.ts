import { z } from 'zod'
import type { RequestStatus, UserRole } from '../types/domain'

export const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  waiting: 'Ожидание',
  resolved: 'Решена',
  closed: 'Закрыта'
}

export const ROLE_LABELS: Record<UserRole, string> = {
  Client: 'Клиент',
  Operator: 'Оператор',
  Agent: 'Исполнитель',
  Admin: 'Администратор'
}

export const ALLOWED_STATUS_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  new: ['in_progress', 'waiting', 'closed'],
  in_progress: ['waiting', 'resolved', 'closed'],
  waiting: ['in_progress', 'resolved', 'closed'],
  resolved: ['closed', 'in_progress'],
  closed: []
}

export function canTransitionStatus(from: RequestStatus, to: RequestStatus): boolean {
  if (from === to) return true
  return ALLOWED_STATUS_TRANSITIONS[from]?.includes(to) ?? false
}

export const loginSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(4, 'Минимум 4 символа')
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Введите имя (минимум 2 символа)'),
  companyName: z.string().min(2, 'Укажите название компании'),
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Пароль должен быть не короче 6 символов')
})

export const createRequestSchema = z.object({
  title: z.string().min(3, 'Заполните название заявки'),
  categoryId: z.string().min(1, 'Выберите категорию'),
  description: z.string().min(5, 'Опишите проблему подробнее'),
  priority: z.enum(['low', 'normal', 'high', 'critical']).default('normal')
})

export const assignAgentSchema = z.object({
  assigneeId: z.string().min(1, 'Выберите исполнителя'),
  comment: z.string().optional()
})

export const changeStatusSchema = z.object({
  status: z.enum(['new', 'in_progress', 'waiting', 'resolved', 'closed']),
  resolutionNote: z.string().optional(),
  waitingReason: z.string().optional(),
  closedReason: z.string().optional()
}).superRefine((data, ctx) => {
  if (data.status === 'resolved' && (!data.resolutionNote || data.resolutionNote.trim().length < 3)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['resolutionNote'],
      message: 'Укажите результат решения'
    })
  }
  if (data.status === 'waiting' && (!data.waitingReason || data.waitingReason.trim().length < 3)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['waitingReason'],
      message: 'Укажите причину ожидания'
    })
  }
  if (data.status === 'closed' && (!data.closedReason || data.closedReason.trim().length < 3)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['closedReason'],
      message: 'Укажите причину закрытия'
    })
  }
})

export const createCommentSchema = z.object({
  text: z.string().min(1, 'Комментарий не может быть пустым').max(2000)
})
