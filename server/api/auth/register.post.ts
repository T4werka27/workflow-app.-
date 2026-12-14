import { eq } from 'drizzle-orm'
import { db } from '../../database'
import { users, customers } from '../../database/schema'
import { ensureSeeded, hashPassword } from '../../database/seed'
import { setSessionCookie } from '../../utils/session'
import { registerSchema } from '../../../shared/utils/validation'

export default defineEventHandler(async (event) => {
  await ensureSeeded()

  const rawBody = await readBody(event)
  const parsed = registerSchema.safeParse(rawBody)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      message: parsed.error.issues[0]?.message || 'Ошибка валидации'
    })
  }

  const emailNormalized = parsed.data.email.trim().toLowerCase()
  const existing = await db.select().from(users).where(eq(users.email, emailNormalized)).limit(1)
  if (existing.length > 0) {
    throw createError({
      statusCode: 409,
      message: 'Пользователь с таким email уже зарегистрирован'
    })
  }

  const customerId = `c-${Date.now()}`
  const userId = `u-${Date.now()}`

  await db.insert(customers).values({
    id: customerId,
    name: parsed.data.companyName.trim()
  })

  await db.insert(users).values({
    id: userId,
    name: parsed.data.name.trim(),
    email: emailNormalized,
    passwordHash: hashPassword(parsed.data.password),
    role: 'Client',
    customerId,
    isActive: true
  })

  setSessionCookie(event, userId)

  return {
    id: userId,
    name: parsed.data.name.trim(),
    email: emailNormalized,
    role: 'Client' as const,
    customerId,
    customerName: parsed.data.companyName.trim(),
    isActive: true
  }
})
