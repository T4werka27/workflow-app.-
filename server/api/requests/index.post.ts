import { count } from 'drizzle-orm'
import { db } from '../../database'
import { requests, timelineEvents } from '../../database/schema'
import { requireAuth } from '../../utils/session'
import { createRequestSchema } from '../../../shared/utils/validation'

export default defineEventHandler(async (event) => {
  const user = requireAuth(event)
  const rawBody = await readBody(event)

  const parsed = createRequestSchema.safeParse(rawBody)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      message: parsed.error.issues[0]?.message || 'Ошибка заполнения формы'
    })
  }

  const targetCustomerId = user.role === 'Client'
    ? user.customerId
    : (rawBody?.customerId || 'c1')

  if (!targetCustomerId) {
    throw createError({ statusCode: 400, message: 'Не определена компания клиента' })
  }

  const totalRows = await db.select({ value: count() }).from(requests)
  const nextNum = 1001 + (totalRows[0]?.value ?? 0)
  const newId = `req-${Date.now()}`

  await db.insert(requests).values({
    id: newId,
    number: `REQ-${nextNum}`,
    title: parsed.data.title.trim(),
    description: parsed.data.description.trim(),
    customerId: targetCustomerId,
    assigneeId: null,
    categoryId: parsed.data.categoryId,
    status: 'new',
    priority: parsed.data.priority
  })

  await db.insert(timelineEvents).values({
    id: `tl-${Date.now()}`,
    requestId: newId,
    authorName: user.name,
    text: 'Заявка создана'
  })

  return { id: newId, number: `REQ-${nextNum}` }
})
