import { eq } from 'drizzle-orm'
import { db } from '../../database'
import { users, customers } from '../../database/schema'
import { ensureSeeded, hashPassword } from '../../database/seed'
import { setSessionCookie } from '../../utils/session'
import { loginSchema } from '../../../shared/utils/validation'

export default defineEventHandler(async (event) => {
  await ensureSeeded()

  const rawBody = await readBody(event)
  const parsed = loginSchema.safeParse(rawBody)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      message: parsed.error.issues[0]?.message || 'Некорректные данные входа'
    })
  }

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      passwordHash: users.passwordHash,
      role: users.role,
      customerId: users.customerId,
      isActive: users.isActive,
      customerName: customers.name
    })
    .from(users)
    .leftJoin(customers, eq(users.customerId, customers.id))
    .where(eq(users.email, parsed.data.email.trim().toLowerCase()))
    .limit(1)

  const user = rows[0]
  if (!user || user.passwordHash !== hashPassword(parsed.data.password)) {
    throw createError({
      statusCode: 401,
      message: 'Неверный email или пароль'
    })
  }

  if (!user.isActive) {
    throw createError({
      statusCode: 403,
      message: 'Учётная запись деактивирована. Обратитесь к администратору.'
    })
  }

  setSessionCookie(event, user.id)

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    customerId: user.customerId,
    customerName: user.customerName ?? null,
    isActive: user.isActive
  }
})
