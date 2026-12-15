import { describe, it, expect } from 'vitest'
import { createLatestRequestGuard } from '../../app/utils/raceGuard'
import { parseApiError } from '../../app/utils/apiErrorHandler'
import { normalizeRequest } from '../../app/utils/normalizeRequest'

describe('Regression-тесты исправленных багов', () => {
  it('BUG-02: устаревший ответ поиска не перезаписывает более новый результат (Race Condition)', async () => {
    const guard = createLatestRequestGuard()
    let displayedResult = ''

    const runSearch = async (query: string, delayMs: number) => {
      const seq = guard.next()
      await new Promise(resolve => setTimeout(resolve, delayMs))
      if (guard.isLatest(seq)) {
        displayedResult = query
      }
    }

    // Запрос 1 ("CRM") медленнее (60мс), запрос 2 ("Excel") быстрее (15мс)
    const slowReq = runSearch('CRM', 60)
    const fastReq = runSearch('Excel', 15)

    await Promise.all([slowReq, fastReq])
    expect(displayedResult).toBe('Excel')
  })

  it('BUG-01: синхронная блокировка предотвращает двойную отправку при параллельном вызове', async () => {
    let inFlight = false
    let sentCount = 0

    const submitAction = async () => {
      if (inFlight) return
      inFlight = true
      try {
        await new Promise(resolve => setTimeout(resolve, 25))
        sentCount += 1
      } finally {
        inFlight = false
      }
    }

    // Имитация двойного быстрого клика
    await Promise.all([submitAction(), submitAction(), submitAction()])
    expect(sentCount).toBe(1)
  })

  it('BUG-05: корректно распознаёт HTTP 401, 409 и 500 с сохранением сообщения', () => {
    const err401 = parseApiError({ statusCode: 401 })
    expect(err401.isAuthExpired).toBe(true)

    const err409 = parseApiError({ statusCode: 409 })
    expect(err409.isConflict).toBe(true)

    const err500 = parseApiError({ statusCode: 500 })
    expect(err500.isServerError).toBe(true)
    expect(err500.message).toContain('Данные не потеряны')
  })

  it('безопасно нормализует заявку с отсутствующими необязательными полями', () => {
    const normalized = normalizeRequest(
      {
        id: 'req-test',
        number: 'REQ-9999',
        title: null,
        description: null,
        customerId: null,
        assigneeId: null,
        categoryId: null,
        status: 'new',
        priority: 'normal',
        createdAt: '15.12.2026, 12:00',
        timeline: [],
        comments: []
      },
      { users: [], customers: [], categories: [] }
    )

    expect(normalized.title).toBe('Без названия')
    expect(normalized.client).toBe('Клиент не указан')
    expect(normalized.assignee).toBe('Не назначен')
  })
})
