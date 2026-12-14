import { createHmac } from 'node:crypto'
import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import { db } from '../database'
import { users, customers } from '../database/schema'
import { ensureSeeded } from '../database/seed'
import type { AuthUser, UserRole } from '../../shared/types/domain'

const COOKIE_NAME = 'wf_session'
const SECRET = process.env.SESSION_SECRET || 'workflow_super_secret_key_2026_nuxt4'

function signPayload(payload: string): string {
  const sig = createHmac('sha256', SECRET).update(payload).digest('hex')
  return `${Buffer.from(payload).toString('base64url')}.${sig}`
}

function verifyPayload(token: string): { userId: string; exp: number } | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  if (!encoded || !sig) return null

  const payload = Buffer.from(encoded, 'base64url').toString('utf-8')
  const expectedSig = createHmac('sha256', SECRET).update(payload).digest('hex')
  if (sig !== expectedSig) return null

  try {
    const parsed = JSON.parse(payload) as { userId: string; exp: number }
    if (Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

export function setSessionCookie(event: H3Event, userId: string) {
  // Сессия на 8 часов
  const payload = JSON.stringify({ userId, exp: Date.now() + 8 * 60 * 60 * 1000 })
  const token = signPayload(payload)
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 8 * 60 * 60
  })
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

export async function getCurrentUser(event: H3Event): Promise<AuthUser | null> {
  await ensureSeeded()

  const token = getCookie(event, COOKIE_NAME)
  if (!token) return null

  const parsed = verifyPayload(token)
  if (!parsed) {
    clearSessionCookie(event)
    return null
  }

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      customerId: users.customerId,
      isActive: users.isActive,
      customerName: customers.name
    })
    .from(users)
    .leftJoin(customers, eq(users.customerId, customers.id))
    .where(eq(users.id, parsed.userId))
    .limit(1)

  const u = rows[0]
  if (!u || !u.isActive) return null

  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    customerId: u.customerId,
    customerName: u.customerName ?? null,
    isActive: u.isActive
  }
}

export function requireAuth(event: H3Event): AuthUser {
  const user = event.context.user as AuthUser | undefined
  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Требуется авторизация. Войдите в систему.'
    })
  }
  return user
}

export function requireRoles(event: H3Event, allowedRoles: UserRole[]): AuthUser {
  const user = requireAuth(event)
  if (!allowedRoles.includes(user.role)) {
    throw createError({
      statusCode: 403,
      message: 'Недостаточно прав для выполнения этого действия.'
    })
  }
  return user
}
