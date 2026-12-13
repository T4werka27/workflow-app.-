export interface ApiUser {
  id: string
  name: string
  role: string
}

export interface ApiCustomer {
  id: string
  name: string
}

export interface ApiCategory {
  id: string
  name: string
}

export interface ApiRequestRecord {
  id: string
  number: string
  title?: string | null
  description?: string | null
  customerId?: string | null
  assigneeId?: string | null
  categoryId?: string | null
  status: 'new' | 'in_progress' | 'waiting' | 'resolved'
  priority: 'low' | 'normal' | 'high' | 'critical'
  createdAt: string
  timeline: Array<{ id: string; date: string; text: string; author: string }>
  comments: Array<{ id: string; author: string; role: string; date: string; text: string }>
}

export const dbUsers: ApiUser[] = [
  { id: 'u1', name: 'Алексей Смирнов', role: 'Старший инженер поддержки' },
  { id: 'u2', name: 'Мария Иванова', role: 'Инженер поддержки' },
  { id: 'u3', name: 'Дмитрий Козлов', role: 'Системный администратор' },
  { id: 'u4', name: 'Елена Соколова', role: 'Специалист 2-й линии' }
]

export const dbCustomers: ApiCustomer[] = [
  { id: 'c1', name: 'ООО «Альфа-Трейд»' },
  { id: 'c2', name: 'ЗАО «Вектор»' },
  { id: 'c3', name: 'ООО «СтройГрупп»' },
  { id: 'c4', name: 'АО «МегаОпт»' },
  { id: 'c5', name: 'ООО «Логистик Плюс»' }
]

export const dbCategories: ApiCategory[] = [
  { id: 'cat1', name: 'Доступы и учётные записи' },
  { id: 'cat2', name: 'Ошибки и сбои ПО' },
  { id: 'cat3', name: 'Оборудование и сети' },
  { id: 'cat4', name: 'Отчёты и выгрузки' }
]

export const dbRequests: ApiRequestRecord[] = [
  {
    id: '1',
    number: 'REQ-1016',
    title: 'После обновления корпоративной CRM сотрудники отдела продаж не могут войти в систему и открыть карточки клиентов',
    description: 'После утреннего релиза сотрудники отдела продаж получают ошибку 403 при попытке открыть карточку клиента.',
    customerId: 'c1',
    assigneeId: 'u1',
    categoryId: 'cat1',
    status: 'in_progress',
    priority: 'critical',
    createdAt: '2026-12-13T10:30:00Z',
    timeline: [
      { id: 't1', date: '13.12.2026, 10:30', text: 'Заявка создана клиентом', author: 'Система' },
      { id: 't2', date: '13.12.2026, 10:35', text: 'Назначен исполнитель: Алексей Смирнов', author: 'Мария Иванова' }
    ],
    comments: [
      { id: 'cm1', author: 'Игорь Петров (Клиент)', role: 'Клиент', date: '13.12.2026, 10:32', text: 'Проблема массовая, 15 менеджеров не могут работать.' }
    ]
  },
  {
    id: '2',
    number: 'REQ-1015',
    title: 'Ошибка выгрузки отчёта в Excel за ноябрь',
    description: 'При нажатии на кнопку «Экспорт в XLSX» страница зависает на 30 секунд и выдает таймаут.',
    customerId: 'c2',
    assigneeId: 'u2',
    categoryId: 'cat4',
    status: 'new',
    priority: 'high',
    createdAt: '2026-12-13T09:45:00Z',
    timeline: [{ id: 't1', date: '13.12.2026, 09:45', text: 'Заявка создана', author: 'Система' }],
    comments: []
  },
  {
    id: '3',
    number: 'REQ-1014',
    title: 'Подключить нового сотрудника к корпоративной почте',
    description: 'Завести учётную запись для нового маркетолога Ольги Новиковой.',
    customerId: 'c1',
    assigneeId: 'u3',
    categoryId: 'cat1',
    status: 'resolved',
    priority: 'normal',
    createdAt: '2026-12-12T17:20:00Z',
    timeline: [{ id: 't1', date: '12.12.2026, 17:20', text: 'Заявка выполнена', author: 'Дмитрий Козлов' }],
    comments: []
  },
  {
    id: '4',
    number: 'REQ-1013',
    title: 'Обновить SSL-сертификат на тестовом стенде',
    description: 'Срок действия сертификата истекает через 3 дня.',
    customerId: 'c3',
    assigneeId: 'u3',
    categoryId: 'cat3',
    status: 'waiting',
    priority: 'high',
    createdAt: '2026-12-12T15:10:00Z',
    timeline: [{ id: 't1', date: '12.12.2026, 15:10', text: 'Заявка создана', author: 'DevOps' }],
    comments: []
  },
  {
    id: '5',
    number: 'REQ-1012',
    title: null, // Специально пропущенное поле для проверки экрана 2.06 (Заявка без названия)
    description: 'Обращение поступило по телефону, оператор не заполнил тему.',
    customerId: null,
    assigneeId: 'u2',
    categoryId: 'cat2',
    status: 'new',
    priority: 'normal',
    createdAt: '2026-12-12T13:00:00Z',
    timeline: [{ id: 't1', date: '12.12.2026, 13:00', text: 'Заявка зарегистрирована', author: 'Система' }],
    comments: []
  },
  {
    id: '6',
    number: 'REQ-1011',
    title: 'Сбой печати на сетевом принтере бухгалтерии',
    description: 'Документы зависают в очереди печати.',
    customerId: 'c4',
    assigneeId: 'u1',
    categoryId: 'cat3',
    status: 'resolved',
    priority: 'low',
    createdAt: '2026-12-11T16:40:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '7',
    number: 'REQ-1010',
    title: 'Настроить права доступа для стажёров аналитики',
    description: 'Доступ только на чтение к дашбордам продаж.',
    customerId: 'c2',
    assigneeId: null,
    categoryId: 'cat1',
    status: 'new',
    priority: 'normal',
    createdAt: '2026-12-11T14:15:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '8',
    number: 'REQ-1009',
    title: 'Ошибка авторизации в мобильном приложении',
    description: 'После ввода SMS-кода приложение закрывается.',
    customerId: 'c5',
    assigneeId: 'u4',
    categoryId: 'cat2',
    status: 'in_progress',
    priority: 'high',
    createdAt: '2026-12-11T11:30:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '9',
    number: 'REQ-1008',
    title: 'Подключить IP-телефонию для нового офиса',
    description: 'Требуется настроить 5 SIP-номеров.',
    customerId: 'c3',
    assigneeId: 'u1',
    categoryId: 'cat3',
    status: 'waiting',
    priority: 'normal',
    createdAt: '2026-12-10T18:00:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '10',
    number: 'REQ-1007',
    title: 'Не работает почтовый сервер на отправку внешних писем',
    description: 'Письма возвращаются с ошибкой SMTP 550.',
    customerId: 'c2',
    assigneeId: 'u3',
    categoryId: 'cat3',
    status: 'in_progress',
    priority: 'critical',
    createdAt: '2026-12-10T14:20:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '11',
    number: 'REQ-1006',
    title: 'Настроить еженедельную рассылку сводки KPI',
    description: 'Отправка каждый понедельник в 09:00 руководителям отделов.',
    customerId: 'c4',
    assigneeId: 'u2',
    categoryId: 'cat4',
    status: 'new',
    priority: 'low',
    createdAt: '2026-12-10T10:05:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '12',
    number: 'REQ-1005',
    title: 'Проверить резервное копирование баз данных',
    description: 'Плановая проверка целостности бэкапов за неделю.',
    customerId: 'c5',
    assigneeId: 'u1',
    categoryId: 'cat2',
    status: 'resolved',
    priority: 'normal',
    createdAt: '2026-12-09T16:50:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '13',
    number: 'REQ-1004',
    title: 'Настроить VPN-доступ для удалённого сотрудника',
    description: 'Выпустить конфигурационный файл OpenVPN.',
    customerId: 'c2',
    assigneeId: null,
    categoryId: 'cat1',
    status: 'new',
    priority: 'high',
    createdAt: '2026-12-09T12:10:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '14',
    number: 'REQ-1003',
    title: 'Заменить картридж принтера в переговорной №2',
    description: 'Принтер выдаёт сообщение о низком уровне тонера.',
    customerId: 'c1',
    assigneeId: null,
    categoryId: 'cat3',
    status: 'new',
    priority: 'critical',
    createdAt: '2026-12-08T15:30:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '15',
    number: 'REQ-1002',
    title: 'Восстановить доступ к общей сетевой папке',
    description: 'После смены пароля пропал доступ к диску Z.',
    customerId: 'c2',
    assigneeId: 'u1',
    categoryId: 'cat1',
    status: 'resolved',
    priority: 'normal',
    createdAt: '2026-12-08T11:00:00Z',
    timeline: [],
    comments: []
  },
  {
    id: '16',
    number: 'REQ-1001',
    title: 'Обновить антивирусные базы на рабочих станциях',
    description: 'Плановое обновление на 20 компьютерах.',
    customerId: 'c4',
    assigneeId: 'u3',
    categoryId: 'cat2',
    status: 'waiting',
    priority: 'low',
    createdAt: '2026-12-07T09:20:00Z',
    timeline: [],
    comments: []
  }
]
