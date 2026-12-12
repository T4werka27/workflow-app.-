import type { SupportRequest, RequestStatus, RequestPriority } from '~/types/request'

export const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  waiting: 'Ожидает ответа',
  resolved: 'Решена'
}

export const PRIORITY_LABELS: Record<RequestPriority, string> = {
  low: 'Низкий',
  normal: 'Обычный',
  high: 'Высокий',
  critical: 'Критический'
}

export const ASSIGNEES = [
  'Алексей Смирнов',
  'Мария Иванова',
  'Дмитрий Козлов',
  'Елена Соколова',
  'Не назначен'
]

export const initialMockRequests: SupportRequest[] = [
  {
    id: '1',
    number: 'REQ-1001',
    title: 'Не работает доступ к CRM после обновления',
    description: 'После утреннего релиза сотрудники отдела продаж получают ошибку 403 при попытке открыть карточку клиента.',
    client: 'ООО «Альфа-Трейд»',
    assignee: 'Алексей Смирнов',
    status: 'in_progress',
    priority: 'critical',
    createdAt: '12.12.2026, 09:15',
    timeline: [
      { id: 't1', date: '12.12.2026, 09:15', text: 'Заявка создана клиентом', author: 'Система' },
      { id: 't2', date: '12.12.2026, 09:22', text: 'Назначен исполнитель: Алексей Смирнов', author: 'Мария Иванова' },
      { id: 't3', date: '12.12.2026, 09:30', text: 'Статус изменён на «В работе»', author: 'Алексей Смирнов' }
    ],
    comments: [
      { id: 'c1', author: 'Игорь Петров (Клиент)', role: 'Клиент', date: '12.12.2026, 09:18', text: 'Проблема массовая, 15 менеджеров не могут работать.' },
      { id: 'c2', author: 'Алексей Смирнов', role: 'Инженер поддержки', date: '12.12.2026, 09:35', text: 'Проверили логи авторизации, нашли конфликт ролей. Готовим фикс.' }
    ]
  },
  {
    id: '2',
    number: 'REQ-1002',
    title: 'Ошибка выгрузки отчёта в Excel за ноябрь',
    description: 'При нажатии на кнопку «Экспорт в XLSX» страница зависает на 30 секунд и выдает таймаут.',
    client: 'ЗАО «Вектор»',
    assignee: 'Мария Иванова',
    status: 'new',
    priority: 'high',
    createdAt: '12.12.2026, 10:05',
    timeline: [
      { id: 't1', date: '12.12.2026, 10:05', text: 'Заявка создана через портал', author: 'Система' }
    ],
    comments: [
      { id: 'c1', author: 'Анна Белова', role: 'Бухгалтер', date: '12.12.2026, 10:07', text: 'Отчёт нужен до конца рабочего дня.' }
    ]
  },
  {
    id: '3',
    number: 'REQ-1003',
    title: 'Подключить нового сотрудника к корпоративной почте',
    description: 'Необходимо завести учётную запись для нового маркетолога Ольги Новиковой и добавить в рассылку.',
    client: 'Внутренний запрос',
    assignee: 'Дмитрий Козлов',
    status: 'resolved',
    priority: 'normal',
    createdAt: '11.12.2026, 16:40',
    timeline: [
      { id: 't1', date: '11.12.2026, 16:40', text: 'Заявка создана', author: 'HR-отдел' },
      { id: 't2', date: '11.12.2026, 17:15', text: 'Статус изменён на «Решена»', author: 'Дмитрий Козлов' }
    ],
    comments: [
      { id: 'c1', author: 'Дмитрий Козлов', role: 'Системный администратор', date: '11.12.2026, 17:15', text: 'Почта создана, доступы отправлены руководителю.' }
    ]
  },
  {
    id: '4',
    number: 'REQ-1004',
    title: 'Не приходят SMS-уведомления при смене пароля',
    description: 'Клиенты жалуются на задержку кодов подтверждения более 10 минут.',
    client: 'ИП Морозов',
    assignee: 'Алексей Смирнов',
    status: 'waiting',
    priority: 'high',
    createdAt: '11.12.2026, 14:20',
    timeline: [
      { id: 't1', date: '11.12.2026, 14:20', text: 'Заявка создана', author: 'Система' },
      { id: 't2', date: '11.12.2026, 15:00', text: 'Запрос передан SMS-провайдеру', author: 'Алексей Смирнов' }
    ],
    comments: []
  },
  {
    id: '5',
    number: 'REQ-1005',
    title: 'Обновить сертификат безопасности на тестовом стенде',
    description: 'Срок действия SSL-сертификата на stage-сервере истекает через 3 дня.',
    client: 'Внутренний запрос',
    assignee: 'Дмитрий Козлов',
    status: 'in_progress',
    priority: 'normal',
    createdAt: '11.12.2026, 11:10',
    timeline: [{ id: 't1', date: '11.12.2026, 11:10', text: 'Заявка создана', author: 'DevOps' }],
    comments: []
  },
  {
    id: '6',
    number: 'REQ-1006',
    title: 'Добавить поле «ИНН» в форму регистрации контрагента',
    description: 'По требованию юридического отдела поле должно быть обязательным для юрлиц.',
    client: 'ООО «СтройГрупп»',
    assignee: 'Елена Соколова',
    status: 'new',
    priority: 'low',
    createdAt: '10.12.2026, 18:00',
    timeline: [{ id: 't1', date: '10.12.2026, 18:00', text: 'Заявка создана', author: 'Система' }],
    comments: []
  },
  {
    id: '7',
    number: 'REQ-1007',
    title: 'Падение сервиса оплаты при выборе СБП',
    description: 'При попытке оплатить заказ по QR-коду возвращается ошибка 502 Bad Gateway.',
    client: 'Интернет-магазин «ТехноМир»',
    assignee: 'Алексей Смирнов',
    status: 'resolved',
    priority: 'critical',
    createdAt: '10.12.2026, 13:45',
    timeline: [
      { id: 't1', date: '10.12.2026, 13:45', text: 'Создан критический инцидент', author: 'Мониторинг' },
      { id: 't2', date: '10.12.2026, 14:12', text: 'Шлюз перезапущен, оплата восстановлена', author: 'Алексей Смирнов' }
    ],
    comments: []
  },
  {
    id: '8',
    number: 'REQ-1008',
    title: 'Настроить права доступа для стажёров аналитики',
    description: 'Открыть доступ только на чтение к дашбордам продаж за текущий квартал.',
    client: 'Внутренний запрос',
    assignee: 'Мария Иванова',
    status: 'resolved',
    priority: 'low',
    createdAt: '10.12.2026, 10:30',
    timeline: [{ id: 't1', date: '10.12.2026, 10:30', text: 'Заявка создана', author: 'Руководитель аналитики' }],
    comments: []
  },
  {
    id: '9',
    number: 'REQ-1009',
    title: 'Не отображается логотип компании в печатной форме счёта',
    description: 'Вместо изображения выводится битая иконка при сохранении в PDF.',
    client: 'ООО «Логистик Плюс»',
    assignee: 'Елена Соколова',
    status: 'waiting',
    priority: 'normal',
    createdAt: '09.12.2026, 17:20',
    timeline: [{ id: 't1', date: '09.12.2026, 17:20', text: 'Запросили исходный файл логотипа у клиента', author: 'Елена Соколова' }],
    comments: []
  },
  {
    id: '10',
    number: 'REQ-1010',
    title: 'Замедление поиска по каталогу товаров (> 50 000 позиций)',
    description: 'Поисковые подсказки открываются с задержкой 4–5 секунд.',
    client: 'АО «МегаОпт»',
    assignee: 'Не назначен',
    status: 'new',
    priority: 'high',
    createdAt: '09.12.2026, 15:10',
    timeline: [{ id: 't1', date: '09.12.2026, 15:10', text: 'Заявка создана', author: 'Система' }],
    comments: []
  },
  {
    id: '11',
    number: 'REQ-1011',
    title: 'Перенос архива документов за 2025 год в облачное хранилище',
    description: 'Необходимо освободить место на основном сервере баз данных.',
    client: 'Внутренний запрос',
    assignee: 'Дмитрий Козлов',
    status: 'in_progress',
    priority: 'low',
    createdAt: '08.12.2026, 12:00',
    timeline: [{ id: 't1', date: '08.12.2026, 12:00', text: 'Запущено фоновое копирование', author: 'Дмитрий Козлов' }],
    comments: []
  },
  {
    id: '12',
    number: 'REQ-1012',
    title: 'Дублирование уведомлений в Telegram-боте поддержки',
    description: 'Каждое новое сообщение от клиента приходит оператору дважды.',
    client: 'ООО «СервисПро»',
    assignee: 'Не назначен',
    status: 'new',
    priority: 'normal',
    createdAt: '08.12.2026, 09:40',
    timeline: [{ id: 't1', date: '08.12.2026, 09:40', text: 'Заявка создана', author: 'Система' }],
    comments: []
  }
]
