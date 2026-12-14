import { useAuth } from '../composables/useAuth'
export default defineNuxtRouteMiddleware(async (to) => {
  const publicPaths = ['/', '/login', '/register', '/forbidden']
  const { user, isLoaded, fetchMe } = useAuth()

  if (!isLoaded.value) {
    await fetchMe()
  }

  // Если не авторизован и идёт в закрытый раздел — отправляем на вход
  if (!user.value && !publicPaths.includes(to.path)) {
    return navigateTo('/login')
  }

  // Если уже вошёл и открыл /login или /register — отправляем в заявки
  if (user.value && (to.path === '/login' || to.path === '/register')) {
    return navigateTo('/requests')
  }

  // Проверка админского раздела (/admin/...)
  if (to.path.startsWith('/admin') && user.value?.role !== 'Admin') {
    return navigateTo('/forbidden')
  }
})
