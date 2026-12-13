import { useDebounce } from './useDebounce'
import type {
  UserItem,
  CustomerItem,
  CategoryItem,
  RequestsApiResponse,
  SortOrder,
  SupportRequest,
  RequestStatus,
  RequestPriority
} from '~/types/request'
import { normalizeRequest, formatHttpError } from '~/utils/normalizeRequest'
import { STATUS_LABELS, PRIORITY_LABELS } from '~/utils/mockRequests'

export const useRequests = () => {
  const route = useRoute()
  const router = useRouter()

  // 1. Загрузка справочников (/api/users, /api/customers, /api/categories)
  const { data: usersData } = useFetch<UserItem[]>('/api/users', { default: () => [] })
  const { data: customersData } = useFetch<CustomerItem[]>('/api/customers', { default: () => [] })
  const { data: categoriesData } = useFetch<CategoryItem[]>('/api/categories', { default: () => [] })

  const lookups = computed(() => ({
    users: usersData.value || [],
    customers: customersData.value || [],
    categories: categoriesData.value || []
  }))

  // 2. Состояние фильтров, сортировки и страницы (восстанавливается из URL)
  const searchInput = ref<string>(String(route.query.q || ''))
  const debouncedSearch = useDebounce(searchInput, 400)
  const statusFilter = ref<string>(String(route.query.status || 'all'))
  const priorityFilter = ref<string>(String(route.query.priority || 'all'))
  const assigneeFilter = ref<string>(String(route.query.assignee || 'all'))
  const sortOrder = ref<SortOrder>(route.query.sort === 'oldest' ? 'oldest' : 'newest')
  const page = ref<number>(Math.max(1, Number(route.query.page) || 1))
  const limit = 12

  // Флаг симуляции ошибок 429 / 500
  const simulateError = ref<string>('')

  // Синхронизация состояния с query-параметрами URL
  watch([debouncedSearch, statusFilter, priorityFilter, assigneeFilter, sortOrder, page], () => {
    const query: Record<string, string> = {}
    if (debouncedSearch.value.trim()) query.q = debouncedSearch.value.trim()
    if (statusFilter.value !== 'all') query.status = statusFilter.value
    if (priorityFilter.value !== 'all') query.priority = priorityFilter.value
    if (assigneeFilter.value !== 'all') query.assignee = assigneeFilter.value
    if (sortOrder.value !== 'newest') query.sort = sortOrder.value
    if (page.value > 1) query.page = String(page.value)

    router.replace({ query })
  })

  // Сброс на 1-ю страницу при изменении любого фильтра
  watch([debouncedSearch, statusFilter, priorityFilter, assigneeFilter, sortOrder], () => {
    page.value = 1
  })

  // Параметры запроса к GET /api/requests
  const apiQuery = computed(() => ({
    q: debouncedSearch.value.trim() || undefined,
    status: statusFilter.value !== 'all' ? statusFilter.value : undefined,
    priority: priorityFilter.value !== 'all' ? priorityFilter.value : undefined,
    assignee: assigneeFilter.value !== 'all' ? assigneeFilter.value : undefined,
    sort: sortOrder.value,
    page: page.value,
    limit,
    simulateError: simulateError.value || undefined
  }))

  // 3. Получение списка заявок через useFetch
  const { data: rawResponse, pending, error, refresh } = useFetch<RequestsApiResponse>('/api/requests', {
    query: apiQuery,
    watch: [apiQuery]
  })

  // Локально созданные заявки в текущей сессии
  const localAddedRequests = useState<SupportRequest[]>('local-added-requests', () => [])

  // Нормализованный список для UI
  const requests = computed<SupportRequest[]>(() => {
    const apiItems = (rawResponse.value?.items || []).map(raw => normalizeRequest(raw, lookups.value))
    if (page.value === 1 && !debouncedSearch.value && statusFilter.value === 'all' && priorityFilter.value === 'all' && assigneeFilter.value === 'all') {
      return [...localAddedRequests.value, ...apiItems]
    }
    return apiItems
  })

  // Флаг наличия заявок с пропущенными полями (для баннера на скриншоте 2.06)
  const hasIncompleteItems = computed(() => requests.value.some(r => r.isIncomplete))

  const totalItems = computed(() => (rawResponse.value?.total || 0) + localAddedRequests.value.length)
  const totalPages = computed(() => rawResponse.value?.totalPages || 1)

  const stats = computed(() => ({
    total: totalItems.value,
    newCount: (rawResponse.value?.stats.newCount || 0) + localAddedRequests.value.length,
    inProgressCount: rawResponse.value?.stats.inProgressCount || 0,
    waitingCount: rawResponse.value?.stats.waitingCount || 0,
    resolvedCount: rawResponse.value?.stats.resolvedCount || 0
  }))

  const formattedError = computed(() => (error.value ? formatHttpError(error.value) : null))

  const resetFilters = () => {
    searchInput.value = ''
    debouncedSearch.value = ''
    statusFilter.value = 'all'
    priorityFilter.value = 'all'
    assigneeFilter.value = 'all'
    sortOrder.value = 'newest'
    page.value = 1
    simulateError.value = ''
  }

  const triggerErrorTest = async (code: '' | '429' | '500') => {
    simulateError.value = code
    await refresh()
  }

  const createRequest = (payload: {
    title: string
    description: string
    client: string
    priority: RequestPriority
    assignee: string
  }) => {
    const now = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
    localAddedRequests.value.unshift({
      id: String(Date.now()),
      number: `REQ-${1017 + localAddedRequests.value.length}`,
      title: payload.title,
      isIncomplete: false,
      description: payload.description,
      client: payload.client || 'Внутренний запрос',
      assignee: payload.assignee,
      assigneeId: 'u1',
      category: 'Общие вопросы',
      status: 'new',
      priority: payload.priority,
      createdAt: now,
      timeline: [{ id: `t-${Date.now()}`, date: now, text: 'Заявка создана вручную', author: 'Вы' }],
      comments: []
    })
  }

  const updateRequestParams = (
    target: SupportRequest,
    updates: { status: RequestStatus; priority: RequestPriority; assignee: string }
  ) => {
    const now = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
    if (target.status !== updates.status) {
      target.timeline.push({ id: `t-${Date.now()}-s`, date: now, text: `Статус изменён на «${STATUS_LABELS[updates.status]}»`, author: 'Вы' })
      target.status = updates.status
    }
    if (target.priority !== updates.priority) {
      target.timeline.push({ id: `t-${Date.now()}-p`, date: now, text: `Приоритет изменён на «${PRIORITY_LABELS[updates.priority]}»`, author: 'Вы' })
      target.priority = updates.priority
    }
    if (target.assignee !== updates.assignee) {
      target.timeline.push({ id: `t-${Date.now()}-a`, date: now, text: `Назначен исполнитель: ${updates.assignee}`, author: 'Вы' })
      target.assignee = updates.assignee
    }
  }

  const addComment = (target: SupportRequest, text: string) => {
    if (!text.trim()) return
    const now = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
    target.comments.push({
      id: `c-${Date.now()}`,
      author: 'Алексей Смирнов (Вы)',
      role: 'Специалист поддержки',
      date: now,
      text: text.trim()
    })
    target.timeline.push({ id: `t-${Date.now()}`, date: now, text: 'Добавлен новый комментарий', author: 'Вы' })
  }

  return {
    requests,
    lookups,
    pending,
    formattedError,
    refresh,
    searchInput,
    debouncedSearch,
    statusFilter,
    priorityFilter,
    assigneeFilter,
    sortOrder,
    page,
    limit,
    totalItems,
    totalPages,
    stats,
    hasIncompleteItems,
    resetFilters,
    triggerErrorTest,
    createRequest,
    updateRequestParams,
    addComment
  }
}
