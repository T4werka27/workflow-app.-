import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '../../database'
import { users } from '../../database/schema'
import { requireRoles } from '../../utils/session'

const updateUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(['Client', 'Operator', 'Agent', 'Admin']).optional()
})

export default defineEventHandler(async (event) => {
  requireRoles(event, ['Admin'])

  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'Не указан ID пользователя' })

  const parsed = updateUserSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: 'Некорректные параметры' })
  }

  const [updated] = await db
    .update(users)
    .set(parsed.data)
    .where(eq(users.id, id))
    .returning()

  if (!updated) {
    throw createError({ statusCode: 404, message: 'Пользователь не найден' })
  }

  return {
    id: updated.id,
    name: updated.name,
    role: updated.role,
    isActive: updated.isActive
  }
})
