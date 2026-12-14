import type { AuthUser } from '../../../shared/types/domain'

export default defineEventHandler((event) => {
  const user = (event.context.user as AuthUser | null) ?? null
  return { user }
})
