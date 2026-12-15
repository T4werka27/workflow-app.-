import type {
  UserItem,
  CustomerItem,
  CategoryItem,
  RequestsApiResponse,
  SortOrder,
  SupportRequest
} from '~/types/request'
import { normalizeRequest } from '~/utils/normalizeRequest'
import { createLatestRequestGuard } from '~/utils/raceGuard'
import { parseApiError } from '~/utils/apiErrorHandler'
import { useDebounce } from './useDebounce'
import { useAuth } from './useAuth'

export const useRequests = () => {
  const route = useRoute()
  const router = useRouter()
  const { logout } = useAuth()

  const { data: usersData } = useFetch<UserItem[]>('/api/users', { default: () => [] })
  const { data: customersData } = useFetch<CustomerItem[]>('/api/customers', { default: () => [] })
  const { data: categoriesData } = useFetch<CategoryItem[]>('/api/categories', { default: () => [] })

  const lookups = computed(() => ({
    users: usersData.value || [],
    customers: customersData.value || [],
    categories: categoriesData.value || []
  }))

  const searchInput = ref<string>(String(route.query.q || ''))
  const debouncedSearch = useDebounce(searchInput, 350)
  const statusFilter = ref<string>(String(route.query.status || 'all'))
  const priorityFilter = ref<string>(String(route.query.priority || 'all'))
  const assigneeFilter = ref<string>(String(route.query.assignee || 'all'))
  const sortOrder = ref<SortOrder>(route.query.sort === 'oldest' ? 'oldest' : 'newest')
  const page = ref<number>(Math.max(1, Number(route.query.page) || 1))
  const limit = 12
  const simulateError = ref<string>('')

  const rawResponse = ref<RequestsApiResponse | null>(null)
  const pending = ref<boolean>(false)
  const formattedError = ref<string | null>(null)

  const latestGuard = createLatestRequestGuard()
  let activeController: AbortController | null = null

  const fetchRequests = async () => {
    const seq = latestGuard.next()
    if (activeController) {
      activeController.abort()
    }
    activeController = new AbortController()
    pending.value = true
    formattedError.value = null

    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const data = await $fetch<RequestsApiResponse>('/api/requests', {
        headers,
        signal: activeController.signal,
        query: {
          q: debouncedSearch.value.trim() || undefined,
          status: statusFilter.value !== 'all' ? statusFilter.value : undefined,
          priority: priorityFilter.value !== 'all' ? priorityFilter.value : undefined,
          assignee: assigneeFilter.value !== 'all' ? assigneeFilter.value : undefined,
          sort: sortOrder.value,
          page: page.value,
          limit,
          simulateError: simulateError.value || undefined
        }
      })

      if (!latestGuard.isLatest(seq)) return
      rawResponse.value = data
    } catch (err: unknown) {
      if (!latestGuard.isLatest(seq)) return
      if ((err as { name?: string })?.name === 'AbortError') return

      const parsed = parseApiError(err)
      if (parsed.isAuthExpired) {
        await logout(true)
        return
      }
      formattedError.value = parsed.message
    } finally {
      if (latestGuard.isLatest(seq)) {
        pending.value = false
      }
    }
  }

  watch([debouncedSearch, statusFilter, priorityFilter, assigneeFilter, sortOrder], () => {
    page.value = 1
  })

  watch(
    [debouncedSearch, statusFilter, priorityFilter, assigneeFilter, sortOrder, page],
    () => {
      const query: Record<string, string> = {}
      if (debouncedSearch.value.trim()) query.q = debouncedSearch.value.trim()
      if (statusFilter.value !== 'all') query.status = statusFilter.value
      if (priorityFilter.value !== 'all') query.priority = priorityFilter.value
      if (assigneeFilter.value !== 'all') query.assignee = assigneeFilter.value
      if (sortOrder.value !== 'newest') query.sort = sortOrder.value
      if (page.value > 1) query.page = String(page.value)

      router.replace({ query })
      fetchRequests()
    },
    { immediate: true }
  )

  const requests = computed<SupportRequest[]>(() =>
    (rawResponse.value?.items || []).map(raw => normalizeRequest(raw, lookups.value))
  )

  const hasIncompleteItems = computed(() => requests.value.some(r => r.isIncomplete))
  const totalItems = computed(() => rawResponse.value?.total || 0)
  const totalPages = computed(() => rawResponse.value?.totalPages || 1)

  const stats = computed(() => ({
    total: totalItems.value,
    newCount: rawResponse.value?.stats.newCount || 0,
    inProgressCount: rawResponse.value?.stats.inProgressCount || 0,
    waitingCount: rawResponse.value?.stats.waitingCount || 0,
    resolvedCount: rawResponse.value?.stats.resolvedCount || 0
  }))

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
    await fetchRequests()
  }

  return {
    requests,
    lookups,
    pending,
    formattedError,
    refresh: fetchRequests,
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
    triggerErrorTest
  }
}
