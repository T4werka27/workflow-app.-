import { useAuth } from '../composables/useAuth'

export default defineNuxtRouteMiddleware(async (to) => {
  const publicPaths = ['/', '/login', '/register', '/forbidden']
  const { user, fetchMe } = useAuth()

  if (!publicPaths.includes(to.path)) {
    await fetchMe()
    if (!user.value) {
      return navigateTo('/login', { replace: true })
    }
  }

  if (user.value && (to.path === '/login' || to.path === '/register')) {
    return navigateTo('/requests', { replace: true })
  }

  if (to.path.startsWith('/admin') && user.value?.role !== 'Admin') {
    return navigateTo('/forbidden', { replace: true })
  }
})
