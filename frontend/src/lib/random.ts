import type { Alert, AlertSeverity, AlertType, ChatRow, MetricsBundle } from '@/types'

export function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function randFloat(min: number, max: number, decimals = 1) {
  const factor = 10 ** decimals
  return Math.round((Math.random() * (max - min) + min) * factor) / factor
}

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!
}

export function pickN<T>(items: readonly T[], n: number): T[] {
  const copy = [...items]
  const out: T[] = []
  for (let i = 0; i < n && copy.length; i++) {
    const idx = Math.floor(Math.random() * copy.length)
    out.push(copy[idx]!)
    copy.splice(idx, 1)
  }
  return out
}

export function randId(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}

export function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i)
}

const TEAMS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Data',
  'QA',
  'BizDev',
  'HR',
  'Leadership',
  'Company',
] as const

const CHAT_NAMES = [
  '#product-launch',
  '#core-platform',
  '#design-review',
  '#growth',
  '#backend',
  '#frontend',
  '#data-platform',
  '#qa',
  '#partners-sync',
  '#hiring',
  '#general',
  '#leadership',
  '#mobile',
  '#ml-research',
  '#sre',
  '#support',
  '#sales',
  '#legal',
  '#finance',
  '#community',
  '#design-system',
  '#analytics',
  '#growth-experiments',
  '#allhands',
] as const

const FIRST_NAMES = [
  'Иван',
  'Анна',
  'Сергей',
  'Мария',
  'Денис',
  'Ольга',
  'Артём',
  'Никита',
  'Елена',
  'Юлия',
  'Виктор',
  'Дарья',
  'Олег',
  'Кирилл',
  'Полина',
  'Максим',
  'Вера',
  'Андрей',
  'Алина',
  'Павел',
] as const

const LAST_NAMES = [
  'Петров',
  'Соколова',
  'Орлов',
  'Лебедева',
  'Кузнецов',
  'Иванова',
  'Васильев',
  'Жуков',
  'Морозова',
  'Петрова',
  'Соколов',
  'Смирнов',
  'Новиков',
  'Волкова',
  'Зайцев',
  'Семёнова',
  'Григорьев',
  'Карпов',
  'Белова',
  'Тихонова',
] as const

interface AlertTemplate {
  type: AlertType
  severity: AlertSeverity[]
  texts: string[]
}

const ALERT_TEMPLATES: AlertTemplate[] = [
  {
    type: 'nda_leak',
    severity: ['high', 'critical', 'medium'],
    texts: [
      'Удалено сообщение с упоминанием внутренней дорожной карты Q3 и кодового имени проекта',
      'Удалено сообщение с условиями контракта с партнёром X',
      'Удалено сообщение с зарплатной вилкой за пределами политики раскрытия',
      'Заблокирован файл с внутренней презентацией для совета директоров',
      'Удалена ссылка на конфиденциальный документ из Notion',
      'В сообщении найден namespace кода неанонсированного продукта',
    ],
  },
  {
    type: 'secret_leak',
    severity: ['high', 'critical'],
    texts: [
      'Обнаружен и автоматически отозван AWS access key в сообщении',
      'В сообщении найден токен GitHub PAT, отозван и удалён',
      'Удалено сообщение с production database connection string',
      'Заблокирован OpenAI API key, отправлена нотификация в #security',
      'Удалён JWT-токен из логов, выложенных в чат',
    ],
  },
  {
    type: 'toxic',
    severity: ['low', 'medium', 'high'],
    texts: [
      'Сообщение с пассивно-агрессивным тоном в адрес коллеги. Замечено повышение напряжённости',
      'Сарказм в сторону соседней команды — низкая интенсивность, рекомендуется наблюдение',
      'Унизительное сравнение качества работы — рекомендован разговор 1:1',
      'Грубые замечания в код-ревью без конструктива',
      'Обесценивание чужой идеи в публичном треде',
    ],
  },
  {
    type: 'conflict',
    severity: ['medium', 'high'],
    texts: [
      'Эскалация дискуссии: 7 сообщений с резким тоном между двумя участниками за 12 минут',
      'Раскол по архитектурному решению — рекомендуется фасилитировать звонок',
      'Спор о приоритетах с переходом на личности',
      'Длительная пассивная агрессия в треде — стоит разрулить вживую',
    ],
  },
  {
    type: 'burnout',
    severity: ['medium', 'high'],
    texts: [
      'Активность в чате ночью 4 дня подряд, тон сообщений негативный — возможный признак выгорания',
      'Снижение объёма сообщений на 60%, односложные ответы — стоит проверить состояние',
      'Сотрудник работает сверх 12 часов в день уже неделю',
      'Резкое падение участия в обсуждениях, было активным',
      'Постоянные жалобы на нагрузку и сроки',
    ],
  },
  {
    type: 'praise',
    severity: ['info'],
    texts: [
      'Команда трижды отметила вклад в запуск кампании — рекомендуется публично похвалить',
      'Команда поблагодарила за быстрый разбор регресса — отметить на 1:1',
      'Несколько коллег публично отметили качественную презентацию',
      'Высокий рейтинг ревью от пиров за последний квартал',
      'Спонтанная серия благодарностей в чате',
    ],
  },
  {
    type: 'decision',
    severity: ['info'],
    texts: [
      'Зафиксировано решение: переносим релиз iOS на 14 мая. Создан action item для QA',
      'Решение: A/B-тест запускаем без gating, action item для аналитики',
      'Решено: фичу X отложить на следующий спринт, обновлён roadmap',
      'Утверждён план миграции на новую инфру, ответственный — TL команды',
      'Подтверждён бюджет на закупку GPU, action item — closing с финансами',
    ],
  },
]

function authorName() {
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`
}

function spark(seed: number, length = 14, drift = 0.5) {
  const out: number[] = []
  let v = seed
  for (let i = 0; i < length; i++) {
    v += (Math.random() - 0.5) * drift * Math.max(1, Math.abs(seed) * 0.05)
    out.push(Math.max(0, Math.round(v * 10) / 10))
  }
  return out
}

export function generateMetrics(): MetricsBundle {
  const atmosphere = randInt(64, 86)
  const activeChats = randInt(80, 220)
  const alertsToday = randInt(2, 18)
  const ndaBlocked = randInt(8, 42)
  return {
    atmosphereScore: {
      value: atmosphere,
      deltaPct: randFloat(-6, 8, 1),
      spark: spark(atmosphere - 4, 14, 1.2),
      unit: '/100',
      hint: 'Совокупный индекс настроения по всем чатам',
    },
    activeChats: {
      value: activeChats,
      deltaPct: randFloat(-3, 5, 1),
      spark: spark(activeChats - 12, 14, 2.5),
      hint: 'Чатов с активностью за 24ч',
    },
    alertsToday: {
      value: alertsToday,
      deltaPct: randFloat(-30, 25, 1),
      spark: spark(alertsToday + 4, 14, 2),
      hint: 'Инцидентов с момента 00:00',
    },
    ndaBlocked: {
      value: ndaBlocked,
      deltaPct: randFloat(-10, 40, 1),
      spark: spark(Math.max(2, ndaBlocked - 16), 14, 1.5),
      hint: 'Утечек NDA автоматически удалено за неделю',
    },
  }
}

export function generateChats(count = 12): ChatRow[] {
  const names = pickN(CHAT_NAMES, Math.min(count, CHAT_NAMES.length))
  return names.map((name) => ({
    id: randId('c'),
    name,
    team: pick(TEAMS),
    members: randInt(6, 60),
    atmosphere: randInt(60, 92),
    alerts: randInt(0, 7),
    activity: randInt(40, 720),
    trend: randFloat(-8, 8, 1),
  }))
}

export function generateAlerts(chats: ChatRow[], count = 18): Alert[] {
  if (chats.length === 0) return []
  const out: Alert[] = []
  const now = Date.now()
  for (let i = 0; i < count; i++) {
    const tpl = pick(ALERT_TEMPLATES)
    const chat = pick(chats)
    out.push({
      id: randId('a'),
      type: tpl.type,
      severity: pick(tpl.severity),
      chat: chat.name,
      team: chat.team,
      author: tpl.type === 'praise' ? `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}` : authorName(),
      summary: pick(tpl.texts),
      ts: new Date(now - randInt(0, 60 * 60 * 24 * 4) * 1000).toISOString(),
    })
  }
  return out.sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
}

export { TEAMS, CHAT_NAMES, FIRST_NAMES, LAST_NAMES }
