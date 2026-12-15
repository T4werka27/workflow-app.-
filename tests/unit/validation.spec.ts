import { describe, it, expect } from 'vitest'
import {
  canTransitionStatus,
  changeStatusSchema,
  createRequestSchema,
  createCommentSchema
} from '../../shared/utils/validation'

describe('Бизнес-правила переходов статусов и Zod-валидация', () => {
  it('разрешает корректные переходы статусов и запрещает переход из closed', () => {
    expect(canTransitionStatus('new', 'in_progress')).toBe(true)
    expect(canTransitionStatus('in_progress', 'resolved')).toBe(true)
    expect(canTransitionStatus('resolved', 'closed')).toBe(true)
    expect(canTransitionStatus('closed', 'in_progress')).toBe(false)
    expect(canTransitionStatus('closed', 'new')).toBe(false)
  })

  it('требует обязательное поле результата решения при переводе в resolved', () => {
    const invalid = changeStatusSchema.safeParse({ status: 'resolved', resolutionNote: '' })
    expect(invalid.success).toBe(false)

    const valid = changeStatusSchema.safeParse({
      status: 'resolved',
      resolutionNote: 'Права доступа обновлены в CRM'
    })
    expect(valid.success).toBe(true)
  })

  it('требует причину ожидания (waiting) и причину закрытия (closed)', () => {
    expect(changeStatusSchema.safeParse({ status: 'waiting' }).success).toBe(false)
    expect(
      changeStatusSchema.safeParse({ status: 'waiting', waitingReason: 'Ждём скриншот от клиента' }).success
    ).toBe(true)

    expect(changeStatusSchema.safeParse({ status: 'closed' }).success).toBe(false)
    expect(
      changeStatusSchema.safeParse({ status: 'closed', closedReason: 'Дубликат заявки REQ-1001' }).success
    ).toBe(true)
  })

  it('валидирует форму создания заявки и комментария', () => {
    expect(createRequestSchema.safeParse({ title: '', categoryId: 'cat1', description: 'abc' }).success).toBe(false)
    expect(
      createRequestSchema.safeParse({
        title: 'Сбой авторизации',
        categoryId: 'cat1',
        description: 'Ошибка 500 при входе в личный кабинет',
        priority: 'high'
      }).success
    ).toBe(true)

    expect(createCommentSchema.safeParse({ text: '' }).success).toBe(false)
    expect(createCommentSchema.safeParse({ text: 'Принято в работу' }).success).toBe(true)
  })
})
