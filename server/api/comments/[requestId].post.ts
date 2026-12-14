import { eq } from 'drizzle-orm'
import { db } from '../../database'
import { requests, comments, timelineEvents } from '../../database/schema'
import { requireAuth } from '../../utils/session'
import { createCommentSchema } from '../../../shared/utils/validation'

export default defineEventHandler(async (event) => {
  const user = requireAuth(event)
  const requestId = getRouterParam(event, 'requestId') || getRouterParam(event, 'id')
  if (!requestId) throw createError({ statusCode: 400, message: 'Не указан ID заявки' })

  const query = getQuery(event)
  if (query.simulateError === '500') {
    throw createError({ statusCode: 500, message: 'Не удалось отправить комментарий. Повторите попытку' })
  }

  const reqRows = await db.select().from(requests).where(eq(requests.id, requestId)).limit(1)
  const reqItem = reqRows[0]
  if (!reqItem) throw createError({ statusCode: 404, message: 'Заявка не найдена' })

  if (user.role === 'Client' && reqItem.customerId !== user.customerId) {
    throw createError({ statusCode: 403, message: 'Нет доступа к чужой заявке' })
  }

  const parsed = createCommentSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: parsed.error.issues[0]?.message || 'Введите комментарий' })
  }

  const newCommentId = `cm-${Date.now()}`
  await db.insert(comments).values({
    id: newCommentId,
    requestId,
    authorId: user.id,
    text: parsed.data.text.trim()
  })

  await db.insert(timelineEvents).values({
    id: `tl-${Date.now()}`,
    requestId,
    authorName: user.name,
    text: 'Добавлен комментарий'
  })

  return { id: newCommentId }
})
