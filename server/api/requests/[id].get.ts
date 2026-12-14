import { eq, asc } from 'drizzle-orm'
import { db } from '../../database'
import { requests, customers, users, categories, comments, timelineEvents } from '../../database/schema'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const user = requireAuth(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'Не указан ID заявки' })

  const rows = await db
    .select({
      id: requests.id,
      number: requests.number,
      title: requests.title,
      description: requests.description,
      customerId: requests.customerId,
      customerName: customers.name,
      assigneeId: requests.assigneeId,
      assigneeName: users.name,
      categoryId: requests.categoryId,
      categoryName: categories.name,
      status: requests.status,
      priority: requests.priority,
      resolutionNote: requests.resolutionNote,
      waitingReason: requests.waitingReason,
      closedReason: requests.closedReason,
      createdAt: requests.createdAt
    })
    .from(requests)
    .leftJoin(customers, eq(requests.customerId, customers.id))
    .leftJoin(users, eq(requests.assigneeId, users.id))
    .leftJoin(categories, eq(requests.categoryId, categories.id))
    .where(eq(requests.id, id))
    .limit(1)

  const item = rows[0]
  if (!item) {
    throw createError({ statusCode: 404, message: 'Заявка не найдена' })
  }

  // Запрет доступа Client к чужой заявке (HTTP 403)
  if (user.role === 'Client' && item.customerId !== user.customerId) {
    throw createError({
      statusCode: 403,
      message: 'Нет доступа к чужой заявке'
    })
  }

  const reqComments = await db
    .select({
      id: comments.id,
      text: comments.text,
      createdAt: comments.createdAt,
      authorName: users.name,
      authorRole: users.role
    })
    .from(comments)
    .leftJoin(users, eq(comments.authorId, users.id))
    .where(eq(comments.requestId, id))
    .orderBy(asc(comments.createdAt))

  const reqTimeline = await db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.requestId, id))
    .orderBy(asc(timelineEvents.createdAt))

  return {
    ...item,
    customerName: item.customerName || 'Компания не указана',
    assigneeName: item.assigneeName || 'Не назначен',
    categoryName: item.categoryName || 'Без категории',
    createdAt: item.createdAt.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }),
    comments: reqComments.map(c => ({
      id: c.id,
      author: c.authorName || 'Пользователь',
      role: c.authorRole || 'Client',
      date: c.createdAt.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }),
      text: c.text
    })),
    timeline: reqTimeline.map(t => ({
      id: t.id,
      author: t.authorName,
      date: t.createdAt.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }),
      text: t.text
    }))
  }
})
