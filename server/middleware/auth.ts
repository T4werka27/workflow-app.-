import { getCurrentUser } from '../utils/session'

export default defineEventHandler(async (event) => {
  if (event.path.startsWith('/api/')) {
    event.context.user = await getCurrentUser(event)
  }
})
