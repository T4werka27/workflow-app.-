import { db } from '../../database'
import { users } from '../../database/schema'
import { ensureSeeded } from '../../database/seed'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  requireAuth(event)
  await ensureSeeded()

  const allUsers = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      customerId: users.customerId,
      isActive: users.isActive
    })
    .from(users)

  return allUsers
})
