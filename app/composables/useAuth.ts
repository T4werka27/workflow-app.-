import type { AuthUser } from '../../shared/types/domain'
import { useRequestUiStore } from '~/stores/requestUi'

export const useAuth = () => {
  const user = useState<AuthUser | null>('auth-user', () => null)
  const isLoaded = useState<boolean>('auth-loaded', () => false)

  const fetchMe = async () => {
    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const res = await $fetch<{ user: AuthUser | null }>('/api/auth/me', { headers })
      user.value = res.user
    } catch {
      user.value = null
    } finally {
      isLoaded.value = true
    }
  }

  const login = async (email: string, password: string) => {
    const loggedUser = await $fetch<AuthUser>('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    })
    user.value = loggedUser
    isLoaded.value = true
    return loggedUser
  }

  const register = async (payload: {
    name: string
    companyName: string
    email: string
    password: string
  }) => {
    const createdUser = await $fetch<AuthUser>('/api/auth/register', {
      method: 'POST',
      body: payload
    })
    user.value = createdUser
    isLoaded.value = true
    return createdUser
  }

  const logout = async (expired = false) => {
    if (import.meta.client) {
      try {
        await $fetch('/api/auth/logout', { method: 'POST' })
      } catch {}
      const uiStore = useRequestUiStore()
      uiStore.clearUndo()
      uiStore.clearConflictError()
      clearNuxtData()
    }
    user.value = null
    isLoaded.value = false
    await navigateTo(expired ? '/login?expired=1' : '/login', { replace: true })
  }

  return {
    user,
    isLoaded,
    fetchMe,
    login,
    register,
    logout
  }
}
