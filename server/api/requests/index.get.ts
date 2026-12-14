import { desc, asc, eq } from 'drizzle-orm'
import { db } from '../../database'
import { requests, customers, users, categories } from '../../database/schema'
import { ensureSeeded } from '../../database/seed'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const user = requireAuth(event)
  await ensureSeeded()

  const query = getQuery(event)
  const sortOrder = query.sort === 'oldest' ? asc(requests.createdAt) : desc(requests.createdAt)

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
    .orderBy(sortOrder)

  // Ролевая фильтрация на сервере: Client видит только заявки своей компании
  let filtered = rows
  if (user.role === 'Client') {
    filtered = filtered.filter(r => r.customerId === user.customerId)
  }

  const stats = {
    newCount: filtered.filter(r => r.status === 'new').length,
    inProgressCount: filtered.filter(r => r.status === 'in_progress').length,
    waitingCount: filtered.filter(r => r.status === 'waiting').length,
    resolvedCount: filtered.filter(r => r.status === 'resolved').length,
    closedCount: filtered.filter(r => r.status === 'closed').length
  }

  const q = String(query.q || '').trim().toLowerCase()
  if (q) {
    filtered = filtered.filter(r =>
      r.number.toLowerCase().includes(q) || r.title.toLowerCase().includes(q)
    )
  }

  if (query.status && query.status !== 'all') {
    filtered = filtered.filter(r => r.status === query.status)
  }

  if (query.priority && query.priority !== 'all') {
    filtered = filtered.filter(r => r.priority === query.priority)
  }

  if (query.assignee && query.assignee !== 'all') {
    filtered = query.assignee === 'unassigned'
      ? filtered.filter(r => !r.assigneeId)
      : filtered.filter(r => r.assigneeId === query.assignee)
  }

  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.max(1, Number(query.limit) || 12)
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(page, totalPages)
  const items = filtered.slice((safePage - 1) * limit, safePage * limit).map(r => ({
    ...r,
    customerName: r.customerName || 'Компания не указана',
    assigneeName: r.assigneeName || 'Не назначен',
    categoryName: r.categoryName || 'Без категории',
    createdAt: r.createdAt.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }),
    timeline: [],
    comments: []
  }))

  return { items, total, page: safePage, limit, totalPages, stats }
})
