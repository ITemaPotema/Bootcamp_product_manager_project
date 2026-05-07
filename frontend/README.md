# ПомогИИ — Atmosphere Bot Frontend

MVP-дашборд для AI-бота, который следит за атмосферой в корпоративных чатах:
ловит NDA-утечки, конфликты, выгорание, отмечает позитивные события и
экстрактит решения.

## Стек

- **Vue 3** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (CSS-first config) + **tw-animate-css**
- **shadcn-vue** компоненты (поверх **reka-ui**) — copy-paste стиль
- **@unovis/vue** для графиков (area, stacked bar, donut, sparkline)
- **Pinia** для стейта моковых данных
- **vue-router** для навигации
- **lucide-vue-next** иконки, шрифт **Geist**

## Запуск

```sh
npm install
npm run dev
```

Прод-сборка:

```sh
npm run build
npm run preview
```

Type-check:

```sh
npm run type-check
```

## Структура

```
src/
├── assets/index.css          # Tailwind v4 + dark AI тема (CSS-переменные)
├── lib/utils.ts              # cn(), форматтеры
├── router/                   # vue-router маршруты
├── stores/mock.ts            # Pinia store с моками
├── data/                     # JSON-моки (metrics, alerts, chats)
├── types/                    # Общие типы
├── components/
│   ├── ui/                   # shadcn-vue базовые компоненты
│   ├── layout/               # AppShell, Sidebar, Header
│   ├── dashboard/            # KpiCard, AtmosphereChart, AlertsFeed, ...
│   └── PageHeading.vue
└── pages/                    # 5 страниц (Dashboard / Chats / Alerts / Team Health / Settings)
```

## Что показывает dashboard

- 4 KPI-карточки с дельтой и спарклайном (atmosphere score, активные чаты,
  алерты сегодня, NDA-утечек заблокировано).
- Большой area-чарт sentiment dynamics за 30 дней.
- Live alerts feed (NDA, секреты, токсичность, конфликты, выгорание, похвала,
  решения).
- Stacked bar — atmosphere по командам + риск выгорания.
- Donut breakdown по типам инцидентов.
- Top risk chats (таблица).
- Activity heatmap (день × час).

## Что дальше

- Бек: NestJS / FastAPI + PostgreSQL + Redis (+ ClickHouse для аналитики).
- TG-бот: aiogram 3 / grammY — слушает апдейты и пушит события.
- AI-слой: LLM для саммари + правила/regex для NDA + лёгкая sentiment-модель.
- Дополнительные фичи: burnout detector, action items extractor, weekly digest,
  anonymous mood check, praise radar.
