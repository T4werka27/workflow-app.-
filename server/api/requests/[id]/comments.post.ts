import { dbRequests } from '../../../utils/mockDb'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const query = getQuery(event)
  const body = await readBody<{ text?: string }>(event)

  // Задержка, чтобы увидеть состояние «Отправляем комментарий...» (экран 3.07)
  await new Promise(resolve => setTimeout(resolve, 450))

  if (query.simulateError === '500' || query.simulateError === '409') {
    throw createError({
      statusCode: Number(query.simulateError),
      message: 'Не удалось отправить комментарий. Повторите попытку'
    })
  }

  const reqItem = dbRequests.find(r => r.id === id)
  if (!reqItem) {
    throw createError({ statusCode: 404, message: 'Заявка не найдена' })
  }

  if (!body?.text?.trim()) {
    throw createError({ statusCode: 400, message: 'Текст комментария не может быть пустым' })
  }

  const now = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
  const newComment = {
    id: `cm-${Date.now()}`,
    author: 'Алексей Смирнов',
    role: 'Старший инженер поддержки',
    date: now,
    text: body.text.trim()
  }

  reqItem.comments.push(newComment)
  reqItem.timeline.push({
    id: `t-${Date.now()}`,
    date: now,
    text: 'Добавлен комментарий',
    author: 'Алексей Смирнов'
  })

  return newComment
})
