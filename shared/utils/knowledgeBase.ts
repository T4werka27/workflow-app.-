export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface HelpCategory {
  id: string
  slug: string
  title: string
  description: string
}

export interface ArticleItem {
  slug: string
  title: string
  description: string
  categorySlug: string
  categoryName: string
  readTime: string
  updatedAt: string
  sections: {
    heading: string
    body: string
  }[]
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Как создать заявку?',
    answer: 'Нажмите «Создать заявку» в разделе «Заявки», выберите категорию, опишите проблему и отправьте обращение.'
  },
  {
    id: 'faq-2',
    question: 'Как посмотреть статус обращения?',
    answer: 'Откройте раздел «Заявки» — текущий статус отображается в таблице и в карточке обращения.'
  },
  {
    id: 'faq-3',
    question: 'Что означает «Ожидание»?',
    answer: 'Этот статус ставится, если команде поддержки нужна дополнительная информация от вас или внешнего сервиса.'
  },
  {
    id: 'faq-4',
    question: 'Как подтвердить решение?',
    answer: 'Когда заявка переведена в статус «Решена», проверьте результат в карточке обращения и оставьте комментарий.'
  },
  {
    id: 'faq-5',
    question: 'Что такое SLA?',
    answer: 'SLA — это регламентированное время первой реакции и решения обращения в зависимости от его приоритета.'
  }
]

export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: 'cat-start',
    slug: 'start',
    title: 'Начало работы',
    description: 'Вход, роли, первый экран и создание заявки'
  },
  {
    id: 'cat-requests',
    slug: 'requests',
    title: 'Работа с заявками',
    description: 'Статусы, комментарии, приоритеты и назначение'
  },
  {
    id: 'cat-sla',
    slug: 'sla',
    title: 'Сроки и приоритеты',
    description: 'Как определяются приоритеты и сроки ответа (SLA)'
  }
]

export const ARTICLES_DATA: ArticleItem[] = [
  {
    slug: 'kak-sozdat-pervuyu-zayavku',
    title: 'Как создать первую заявку',
    description: 'Пошаговая инструкция по оформлению первого обращения в службе поддержки WorkFlow.',
    categorySlug: 'start',
    categoryName: 'Начало работы',
    readTime: '3 мин',
    updatedAt: 'Обновлено 12 декабря 2026',
    sections: [
      {
        heading: 'Перед началом',
        body: 'Для создания заявки нужно войти в свой аккаунт клиента и иметь доступ к рабочему пространству компании.'
      },
      {
        heading: '1. Откройте раздел «Заявки»',
        body: 'В верхнем меню перейдите во вкладку «Мои заявки» или «Заявки».'
      },
      {
        heading: '2. Опишите проблему',
        body: 'Укажите понятную тему, выберите подходящую категорию, подробно опишите ситуацию и задайте приоритет.'
      },
      {
        heading: '3. Отправьте обращение',
        body: 'Нажмите кнопку «Создать заявку». Обращению автоматически присвоится уникальный номер и статус «Новая».'
      },
      {
        heading: '4. Следите за обновлениями',
        body: 'Все ответы инженеров и смены статусов отображаются в истории (Timeline) внутри карточки заявки.'
      }
    ]
  },
  {
    slug: 'kak-otslezhivat-status-obrashcheniya',
    title: 'Как отслеживать статус обращения',
    description: 'Разбор всех статусов заявки: Новая, В работе, Ожидание, Решена и Закрыта.',
    categorySlug: 'requests',
    categoryName: 'Работа с заявками',
    readTime: '4 мин',
    updatedAt: 'Обновлено 10 декабря 2026',
    sections: [
      {
        heading: 'Жизненный цикл заявки',
        body: 'Каждое обращение проходит этапы от регистрации («Новая») до выполнения («Решена») и архивирования («Закрыта»).'
      },
      {
        heading: 'Фильтрация и поиск по номеру',
        body: 'Используйте поиск по номеру REQ-XXXX или фильтр по статусу, чтобы быстро найти нужное обращение.'
      }
    ]
  },
  {
    slug: 'kak-dobavit-kommentariy',
    title: 'Как добавить комментарий',
    description: 'Правила переписки с инженерами поддержки и прикрепления уточняющих деталей.',
    categorySlug: 'requests',
    categoryName: 'Работа с заявками',
    readTime: '2 мин',
    updatedAt: 'Обновлено 8 декабря 2026',
    sections: [
      {
        heading: 'Общение внутри карточки',
        body: 'Откройте нужную заявку, прокрутите до блока «Комментарии», введите текст сообщения и нажмите «Отправить комментарий».'
      }
    ]
  },
  {
    slug: 'kak-podtverdit-reshenie',
    title: 'Как подтвердить решение',
    description: 'Что делать, когда инженер зафиксировал результат решения по вашей задаче.',
    categorySlug: 'sla',
    categoryName: 'Сроки и приоритеты',
    readTime: '3 мин',
    updatedAt: 'Обновлено 5 декабря 2026',
    sections: [
      {
        heading: 'Проверка результата',
        body: 'В карточке решённой заявки отображается зелёный блок «Результат решения». Проверьте работоспособность системы и при необходимости оставьте ответ.'
      }
    ]
  }
]
