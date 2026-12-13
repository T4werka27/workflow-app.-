import { dbRequests, dbUsers } from '../../utils/mockDb'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const query = getQuery(event)
  const body = await readBody<{
    status?: 'new' | 'in_progress' | 'waiting' | 'resolved'
    priority?: 'low' | 'normal' | 'high' | 'critical'
    assigneeId?: string | null
  }>(event)

  // Имитация сетевой задержки сервера
  await new Promise(resolve => setTimeout(resolve, 400))

  // Симуляция 409 Conflict (экран 3.05) или 500 Internal Server Error
  if (query.simulateError === '409') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict',
      message: 'Заявка была изменена другим сотрудником. Приоритет и статус восстановлены. Обновите данные и попробуйте снова.'
    })
  }
  if (query.simulateError === '500') {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Ошибка сервера (HTTP 500). Изменение не сохранено и выполнено восстановление.'
    })
  }

  const reqItem = dbRequests.find(r => r.id === id)
  if (!reqItem) {
    throw createError({ statusCode: 404, message: 'Заявка не найдена' })
  }

  const now = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
  const statusMap = { new: 'Новая', in_progress: 'В работе', waiting: 'Ожидает ответа', resolved: 'Решена' }
  const priorityMap = { low: 'Низкий', normal: 'Обычный', high: 'Высокий', critical: 'Критический' }

  if (body.status && body.status !== reqItem.status) {
    reqItem.status = body.status
    reqItem.timeline.push({
      id: `t-${Date.now()}-s`,
      date: now,
      text: `Статус изменён на «${statusMap[body.status]}»`,
      author: 'Алексей Смирнов'
    })
  }

  if (body.priority && body.priority !== reqItem.priority) {
    reqItem.priority = body.priority
    reqItem.timeline.push({
      id: `t-${Date.now()}-p`,
      date: now,
      text: `Приоритет изменён на «${priorityMap[body.priority]}»`,
      author: 'Алексей Смирнов'
    })
  }

  if (body.assigneeId !== undefined && body.assigneeId !== reqItem.assigneeId) {
    reqItem.assigneeId = body.assigneeId || null
    const userName = dbUsers.find(u => u.id === body.assigneeId)?.name || 'Не назначен'
    reqItem.timeline.push({
      id: `t-${Date.now()}-a`,
      date: now,
      text: `Назначен исполнитель: ${userName}`,
      author: 'Алексей Смирнов'
    })
  }

  return reqItem
})
