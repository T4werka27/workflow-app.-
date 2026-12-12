import type { SupportRequest, RequestStatus, RequestPriority } from '~/types/request'
import { initialMockRequests, STATUS_LABELS, PRIORITY_LABELS } from '~/utils/mockRequests'

export const useRequests = () => {
  const requests = useState<SupportRequest[]>('requests', () => structuredClone(initialMockRequests))
  const isLoading = useState<boolean>('requests-loading', () => false)
  const errorMessage = useState<string | null>('requests-error', () => null)

  // Фильтры
  const searchQuery = useState<string>('filter-search', () => '')
  const statusFilter = useState<string>('filter-status', () => 'all')
  const priorityFilter = useState<string>('filter-priority', () => 'all')
  const assigneeFilter = useState<string>('filter-assignee', () => 'all')

  const filteredRequests = computed(() => {
    return requests.value.filter((item) => {
      const q = searchQuery.value.trim().toLowerCase()
      const matchesSearch =
        !q ||
        item.number.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.client.toLowerCase().includes(q)

      const matchesStatus = statusFilter.value === 'all' || item.status === statusFilter.value
      const matchesPriority = priorityFilter.value === 'all' || item.priority === priorityFilter.value
      const matchesAssignee = assigneeFilter.value === 'all' || item.assignee === assigneeFilter.value

      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee
    })
  })

  const stats = computed(() => ({
    total: requests.value.length,
    newCount: requests.value.filter(r => r.status === 'new').length,
    inProgressCount: requests.value.filter(r => r.status === 'in_progress').length,
    resolvedCount: requests.value.filter(r => r.status === 'resolved').length
  }))

  const resetFilters = () => {
    searchQuery.value = ''
    statusFilter.value = 'all'
    priorityFilter.value = 'all'
    assigneeFilter.value = 'all'
  }

  // Симуляция загрузки / пустого списка / ошибки для тестирования состояний
  const simulateScenario = async (mode: 'normal' | 'empty' | 'error') => {
    isLoading.value = true
    errorMessage.value = null
    await new Promise(resolve => setTimeout(resolve, 600))

    if (mode === 'error') {
      errorMessage.value = 'Не удалось загрузить список заявок. Проверьте соединение или повторите попытку.'
    } else if (mode === 'empty') {
      requests.value = []
    } else {
      requests.value = structuredClone(initialMockRequests)
    }
    isLoading.value = false
  }

  const createRequest = (payload: {
    title: string
    description: string
    client: string
    priority: RequestPriority
    assignee: string
  }) => {
    const nextNum = 1001 + requests.value.length
    const now = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
    const newItem: SupportRequest = {
      id: String(Date.now()),
      number: `REQ-${nextNum}`,
      title: payload.title,
      description: payload.description,
      client: payload.client || 'Внутренний запрос',
      assignee: payload.assignee,
      status: 'new',
      priority: payload.priority,
      createdAt: now,
      timeline: [{ id: `t-${Date.now()}`, date: now, text: 'Заявка создана вручную', author: 'Вы' }],
      comments: []
    }
    requests.value.unshift(newItem)
  }

  const updateRequestParams = (
    id: string,
    updates: { status: RequestStatus; priority: RequestPriority; assignee: string }
  ) => {
    const req = requests.value.find(r => r.id === id)
    if (!req) return
    const now = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })

    if (req.status !== updates.status) {
      req.timeline.push({
        id: `t-${Date.now()}-s`,
        date: now,
        text: `Статус изменён на «${STATUS_LABELS[updates.status]}»`,
        author: 'Вы'
      })
      req.status = updates.status
    }
    if (req.priority !== updates.priority) {
      req.timeline.push({
        id: `t-${Date.now()}-p`,
        date: now,
        text: `Приоритет изменён на «${PRIORITY_LABELS[updates.priority]}»`,
        author: 'Вы'
      })
      req.priority = updates.priority
    }
    if (req.assignee !== updates.assignee) {
      req.timeline.push({
        id: `t-${Date.now()}-a`,
        date: now,
        text: `Назначен исполнитель: ${updates.assignee}`,
        author: 'Вы'
      })
      req.assignee = updates.assignee
    }
  }

  const addComment = (id: string, text: string) => {
    const req = requests.value.find(r => r.id === id)
    if (!req || !text.trim()) return
    const now = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })

    req.comments.push({
      id: `c-${Date.now()}`,
      author: 'Алексей Смирнов (Вы)',
      role: 'Специалист поддержки',
      date: now,
      text: text.trim()
    })
    req.timeline.push({
      id: `t-${Date.now()}`,
      date: now,
      text: 'Добавлен новый комментарий',
      author: 'Вы'
    })
  }

  return {
    requests,
    filteredRequests,
    isLoading,
    errorMessage,
    searchQuery,
    statusFilter,
    priorityFilter,
    assigneeFilter,
    stats,
    resetFilters,
    simulateScenario,
    createRequest,
    updateRequestParams,
    addComment
  }
}
