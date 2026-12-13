import { dbRequests } from '../../utils/mockDb'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  // Искусственная задержка для отображения skeleton loading
  await new Promise(resolve => setTimeout(resolve, 350))

  // Симуляция ошибок 429 и 500 по параметру ?simulateError=429 или 500
  if (query.simulateError === '429') {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      message: 'Слишком много запросов (HTTP 429). Подождите пару секунд и повторите попытку.'
    })
  }
  if (query.simulateError === '500') {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Временная ошибка сервера (HTTP 500). Не удалось получить список заявок.'
    })
  }

  let items = [...dbRequests]

  // Подсчёт общей статистики до фильтрации
  const stats = {
    newCount: items.filter(r => r.status === 'new').length,
    inProgressCount: items.filter(r => r.status === 'in_progress').length,
    waitingCount: items.filter(r => r.status === 'waiting').length,
    resolvedCount: items.filter(r => r.status === 'resolved').length
  }

  // Поиск по номеру или названию
  const q = String(query.q || '').trim().toLowerCase()
  if (q) {
    items = items.filter(r =>
      r.number.toLowerCase().includes(q) ||
      (r.title && r.title.toLowerCase().includes(q))
    )
  }

  // Фильтр по статусу
  if (query.status && query.status !== 'all') {
    items = items.filter(r => r.status === query.status)
  }

  // Фильтр по приоритету
  if (query.priority && query.priority !== 'all') {
    items = items.filter(r => r.priority === query.priority)
  }

  // Фильтр по исполнителю
  if (query.assignee && query.assignee !== 'all') {
    if (query.assignee === 'unassigned') {
      items = items.filter(r => !r.assigneeId)
    } else {
      items = items.filter(r => r.assigneeId === query.assignee)
    }
  }

  // Сортировка (Сначала новые / Сначала старые)
  const sort = String(query.sort || 'newest')
  items.sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime()
    const timeB = new Date(b.createdAt).getTime()
    return sort === 'oldest' ? timeA - timeB : timeB - timeA
  })

  // Пагинация (по 12 элементов на страницу, как в макете 2.01)
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.max(1, Number(query.limit) || 12)
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * limit
  const paginatedItems = items.slice(start, start + limit)

  return {
    items: paginatedItems,
    total,
    page: safePage,
    limit,
    totalPages,
    stats
  }
})
