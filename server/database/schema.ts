import { pgTable, text, boolean, timestamp } from 'drizzle-orm/pg-core'

export const customers = pgTable('customers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').$type<'Client' | 'Operator' | 'Agent' | 'Admin'>().notNull(),
  customerId: text('customer_id').references(() => customers.id),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull()
})

export const requests = pgTable('requests', {
  id: text('id').primaryKey(),
  number: text('number').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  customerId: text('customer_id').references(() => customers.id).notNull(),
  assigneeId: text('assignee_id').references(() => users.id),
  categoryId: text('category_id').references(() => categories.id).notNull(),
  status: text('status').$type<'new' | 'in_progress' | 'waiting' | 'resolved' | 'closed'>().notNull(),
  priority: text('priority').$type<'low' | 'normal' | 'high' | 'critical'>().notNull(),
  resolutionNote: text('resolution_note'),
  waitingReason: text('waiting_reason'),
  closedReason: text('closed_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const comments = pgTable('comments', {
  id: text('id').primaryKey(),
  requestId: text('request_id').references(() => requests.id, { onDelete: 'cascade' }).notNull(),
  authorId: text('author_id').references(() => users.id).notNull(),
  text: text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const timelineEvents = pgTable('timeline_events', {
  id: text('id').primaryKey(),
  requestId: text('request_id').references(() => requests.id, { onDelete: 'cascade' }).notNull(),
  authorName: text('author_name').notNull(),
  text: text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})
