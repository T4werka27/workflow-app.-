import { db } from '../../database'
import { categories } from '../../database/schema'
import { ensureSeeded } from '../../database/seed'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  requireAuth(event)
  await ensureSeeded()
  return await db.select().from(categories)
})
