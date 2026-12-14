import { eq } from 'drizzle-orm'
import { db } from '../../database'
import { requests, users, timelineEvents, comments } from '../../database/schema'
import { requireAuth } from '../../utils/session'
import {
  canTransitionStatus,
  changeStatusSchema,
  assignAgentSchema,
  STATUS_LABELS
} from '../../../shared/utils/validation'

export default defineEventHandler(async (event) => {
  const user = requireAuth(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'Не указан ID заявки' })

  const query = getQuery(event)
  if (query.simulateError === '409') {
    throw createError({
      statusCode: 409,
      message: 'Заявка была изменена другим сотрудником. Приоритет и статус восстановлены. Обновите данные и попробуйте снова.'
    })
  }

  const existingRows = await db.select().from(requests).where(eq(requests.id, id)).limit(1)
  const current = existingRows[0]
  if (!current) throw createError({ statusCode: 404, message: 'Заявка не найдена' })

  // Client не может менять статус, приоритет и исполнителя
  if (user.role === 'Client') {
    throw createError({ statusCode: 403, message: 'Клиент не может изменять параметры заявки' })
  }

  const body = await readBody(event)
  const updates: Partial<typeof requests.$inferInsert> = {}

  // 1. Назначение исполнителя (только Operator или Admin, запрет на деактивированного)
  if (body.assigneeId !== undefined) {
    if (user.role !== 'Operator' && user.role !== 'Admin') {
      throw createError({ statusCode: 403, message: 'Назначать исполнителя может только Оператор или Администратор' })
    }

    const parsedAssign = assignAgentSchema.safeParse(body)
    if (!parsedAssign.success) {
      throw createError({ statusCode: 400, message: parsedAssign.error.issues[0]?.message || 'Выберите исполнителя' })
    }

    const targetAgentRows = await db.select().from(users).where(eq(users.id, parsedAssign.data.assigneeId)).limit(1)
    const targetAgent = targetAgentRows[0]
    if (!targetAgent) {
      throw createError({ statusCode: 404, message: 'Выбранный сотрудник не найден' })
    }
    if (!targetAgent.isActive) {
      throw createError({
        statusCode: 400,
        message: 'Деактивированный сотрудник не может получить новое назначение. Выберите активного исполнителя'
      })
    }

    updates.assigneeId = targetAgent.id
    await db.insert(timelineEvents).values({
      id: `tl-${Date.now()}-a`,
      requestId: id,
      authorName: user.name,
      text: `Назначен исполнитель: ${targetAgent.name}`
    })

    if (parsedAssign.data.comment?.trim()) {
      await db.insert(comments).values({
        id: `cm-${Date.now()}-a`,
        requestId: id,
        authorId: user.id,
        text: parsedAssign.data.comment.trim()
      })
    }
  }

  // 2. Смена приоритета
  if (body.priority && body.priority !== current.priority) {
    updates.priority = body.priority
    await db.insert(timelineEvents).values({
      id: `tl-${Date.now()}-p`,
      requestId: id,
      authorName: user.name,
      text: `Приоритет изменён на «${body.priority}»`
    })
  }

  // 3. Смена статуса с проверкой переходов и обязательных причин
  if (body.status && body.status !== current.status) {
    if (!canTransitionStatus(current.status, body.status)) {
      throw createError({
        statusCode: 400,
        message: `Недопустимый переход из статуса «${STATUS_LABELS[current.status]}» в «${STATUS_LABELS[body.status as keyof typeof STATUS_LABELS]}»`
      })
    }

    const parsedStatus = changeStatusSchema.safeParse(body)
    if (!parsedStatus.success) {
      throw createError({
        statusCode: 400,
        message: parsedStatus.error.issues[0]?.message || 'Заполните обязательное поле для смены статуса'
      })
    }

    updates.status = parsedStatus.data.status
    if (parsedStatus.data.resolutionNote) updates.resolutionNote = parsedStatus.data.resolutionNote.trim()
    if (parsedStatus.data.waitingReason) updates.waitingReason = parsedStatus.data.waitingReason.trim()
    if (parsedStatus.data.closedReason) updates.closedReason = parsedStatus.data.closedReason.trim()

    await db.insert(timelineEvents).values({
      id: `tl-${Date.now()}-s`,
      requestId: id,
      authorName: user.name,
      text: `Статус изменён на «${STATUS_LABELS[parsedStatus.data.status]}»`
    })
  }

  if (Object.keys(updates).length > 0) {
    await db.update(requests).set(updates).where(eq(requests.id, id))
  }

  return { ok: true }
})
