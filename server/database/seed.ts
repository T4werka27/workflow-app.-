import { createHash } from 'node:crypto'
import { count } from 'drizzle-orm'
import { db } from './index'
import { customers, users, categories, requests, comments, timelineEvents } from './schema'

export function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export async function ensureSeeded() {
  const existing = await db.select({ value: count() }).from(users)
  if ((existing[0]?.value ?? 0) > 0) return

  await db.insert(customers).values([
    { id: 'c1', name: 'ООО «Альфа-Трейд»' },
    { id: 'c2', name: 'ЗАО «Вектор»' },
    { id: 'c3', name: 'ООО «СтройГрупп»' }
  ])

  const defaultPass = hashPassword('123456')

  await db.insert(users).values([
    {
      id: 'u-client-1',
      name: 'Игорь Петров',
      email: 'client@workflow.ru',
      passwordHash: defaultPass,
      role: 'Client',
      customerId: 'c1',
      isActive: true
    },
    {
      id: 'u-client-2',
      name: 'Анна Белова',
      email: 'client2@workflow.ru',
      passwordHash: defaultPass,
      role: 'Client',
      customerId: 'c2',
      isActive: true
    },
    {
      id: 'u-operator',
      name: 'Мария Иванова',
      email: 'operator@workflow.ru',
      passwordHash: defaultPass,
      role: 'Operator',
      customerId: null,
      isActive: true
    },
    {
      id: 'u-agent-1',
      name: 'Алексей Смирнов',
      email: 'agent@workflow.ru',
      passwordHash: defaultPass,
      role: 'Agent',
      customerId: null,
      isActive: true
    },
    {
      id: 'u-agent-inactive',
      name: 'Олег Соколов',
      email: 'oleg@workflow.ru',
      passwordHash: defaultPass,
      role: 'Agent',
      customerId: null,
      isActive: false // Деактивированный сотрудник для проверки экрана 4.07
    },
    {
      id: 'u-admin',
      name: 'Дмитрий Козлов',
      email: 'admin@workflow.ru',
      passwordHash: defaultPass,
      role: 'Admin',
      customerId: null,
      isActive: true
    }
  ])

  await db.insert(categories).values([
    { id: 'cat1', name: 'Доступы и учётные записи' },
    { id: 'cat2', name: 'Ошибки и сбои ПО' },
    { id: 'cat3', name: 'Оборудование и сети' },
    { id: 'cat4', name: 'Отчёты и выгрузки' }
  ])

  await db.insert(requests).values([
    {
      id: 'req-1',
      number: 'REQ-1001',
      title: 'Не работает доступ к CRM после обновления',
      description: 'После утреннего релиза сотрудники отдела продаж получают ошибку 403 при попытке открыть карточку клиента.',
      customerId: 'c1',
      assigneeId: 'u-agent-1',
      categoryId: 'cat1',
      status: 'in_progress',
      priority: 'high'
    },
    {
      id: 'req-2',
      number: 'REQ-1002',
      title: 'Подключить нового сотрудника к корпоративной почте',
      description: 'Необходимо завести учётную запись для нового маркетолога и добавить в рассылку.',
      customerId: 'c1',
      assigneeId: 'u-agent-1',
      categoryId: 'cat1',
      status: 'resolved',
      priority: 'normal',
      resolutionNote: 'Учётная запись создана, доступы отправлены руководителю.'
    },
    {
      id: 'req-3',
      number: 'REQ-1003',
      title: 'Ошибка выгрузки отчёта в Excel за ноябрь',
      description: 'При нажатии на кнопку «Экспорт в XLSX» страница зависает и выдает таймаут.',
      customerId: 'c2',
      assigneeId: null,
      categoryId: 'cat4',
      status: 'new',
      priority: 'critical'
    }
  ])

  await db.insert(comments).values([
    {
      id: 'cm-1',
      requestId: 'req-1',
      authorId: 'u-client-1',
      text: 'Проблема массовая, 15 менеджеров не могут работать.'
    }
  ])

  await db.insert(timelineEvents).values([
    {
      id: 'tl-1',
      requestId: 'req-1',
      authorName: 'Игорь Петров',
      text: 'Заявка создана клиентом'
    },
    {
      id: 'tl-2',
      requestId: 'req-1',
      authorName: 'Мария Иванова',
      text: 'Назначен исполнитель: Алексей Смирнов'
    }
  ])
}
