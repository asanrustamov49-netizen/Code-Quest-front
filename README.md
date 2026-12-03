# CodeQuest Web

**CodeQuest** — веб- и мобильная игровая образовательная платформа для новичков в программировании: короткие интерактивные уроки, практические задачи с автоматической проверкой, игровые механики (XP, уровни, streak, достижения), AI-наставник и мини-проекты.

> Изучил → попробовал → написал код → проверил → понял ошибку → применил в проекте.

Полное техническое задание — [docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md).

## Назначение frontend

Этот репозиторий — **веб-клиент** CodeQuest на Next.js (деплой — Vercel):
- карта курса, уроки с интерактивными заданиями;
- редактор кода с результатами проверки;
- Dashboard, достижения, AI-наставник, мини-проекты, Code Arena, профиль;
- адаптивная вёрстка под мобильные экраны.

Все данные приходят из **CodeQuest API** (Express, отдельный репозиторий `backend`). Frontend **никогда** не обращается к базе данных или Supabase напрямую и не хранит секретов: только REST-запросы по `NEXT_PUBLIC_API_URL`.

### Текущее состояние

| Статус | Что |
|---|---|
| ✅ Есть | каркас Next.js 16: `src/app/layout.tsx` и `src/app/globals.css` (метаданные и шрифты пока из шаблона Create Next App), настройки Tailwind 4 и ESLint, правила структуры в [AGENTS.md](AGENTS.md) |
| ⏳ Не начато | все страницы, HTTP-клиент, хуки, UI-компоненты, `.env.example` — задачи F0–F11 в [docs/PLAN.md](docs/PLAN.md). Корневой страницы `src/app/page.tsx` сейчас нет: шаблонная удалена в рабочей копии, своя появится в F1 |

Работа над frontend начинается после backend-задач, от которых зависит экран (см. [docs/PLAN.md](docs/PLAN.md)).

## Стек

| Часть | Технология (фактические версии) |
|---|---|
| Фреймворк | Next.js 16.4 (App Router, Turbopack) |
| UI | React 19.3, Tailwind CSS 4.3 |
| Язык | TypeScript 5.9 |
| Проверка кода | ESLint 9 (`eslint-config-next`) |
| Деплой | Vercel |

Компоненты, которых ещё нет (редактор кода, markdown и т.п.), выбираются в задачах F5–F6.

## Архитектура

```
CodeQuest Web (Vercel) ──HTTPS REST──▶ CodeQuest API (Render) ──▶ PostgreSQL (Supabase)
```

Цепочка запроса внутри приложения — звенья не пропускаются:

```
компонент страницы → хук из hooks/ → функция из lib/api/<domain>.ts → lib/api/client.ts (fetch) → backend
```

- `app/` — только маршруты: `page.tsx` импортирует компонент из `components/pages/<PageName>/`.
- Вёрстка страницы — в `components/pages/<PageName>/`, одна папка на страницу.
- `lib/api/` — HTTP-слой без React: базовый клиент и функции запросов по доменам.
- `hooks/` — React-хуки, которые вызывают `lib/api/` и держат состояния загрузки / ошибки / данных.
- Авторизация — JWT в заголовке `Authorization: Bearer` (с задачи backend B2). Cookies и `credentials: "include"` не используются.

## Структура проекта

Целевая структура `src/` (пока существует только `app/`):

```
src/
├── app/                  маршруты Next.js (тонкие page.tsx / layout.tsx)
├── components/
│   ├── pages/<PageName>/ вёрстка страниц: Landing, Auth, Dashboard, LearningPath, Lesson,
│   │                     CodeEditor, Projects, Arena, Achievements, Profile
│   ├── layout/           Header, Sidebar, Footer, AppShell
│   └── ui/               переиспользуемые примитивы: Button, Card, Input, Badge, ProgressBar, Modal
├── hooks/<domain>/       React-хуки: use<Action>.ts
├── lib/api/              client.ts + <domain>.ts — HTTP-запросы без React
├── types/                типы ответов API (зеркало контракта backend)
└── utils/                только мелкие чистые хелперы
```

Что можно и что нельзя класть в каждую папку — [AGENTS.md](AGENTS.md).

## Требования

- Node.js **20.9+** (требование Next.js 16; версия в `engines` проекта не закреплена)
- npm
- Запущенный CodeQuest API (репозиторий `backend`, локально `http://localhost:4000`)

## Установка и настройка `.env`

```bash
npm install
```

Создайте `.env.local` в корне репозитория:

```bash
# адрес CodeQuest API, без "/" в конце
NEXT_PUBLIC_API_URL=http://localhost:4000
```

- `.env.example` появится в задаче F0. Сейчас `.gitignore` игнорирует все `.env*`, поэтому в F0 нужно добавить исключение `!.env.example`, иначе шаблон не попадёт в git.
- В `NEXT_PUBLIC_*` нельзя класть секреты: эти значения попадают в браузер. Ключи Supabase во frontend не используются вообще.
- **CORS:** backend принимает браузерные запросы только с origins из своей переменной `CORS_ORIGINS`. Локально по умолчанию разрешён `http://localhost:3000`. Для другого порта или для домена Vercel адрес нужно добавить в `CORS_ORIGINS` backend; preview-домены Vercel автоматически не разрешаются.

## Команды

```bash
npm run dev        # dev-сервер, http://localhost:3000
npm run lint       # ESLint
npm run build      # production-сборка
npm start          # запуск собранного приложения
```

Перед «готово» проходят `npm run lint` и `npm run build`, страница проверена в браузере на десктопной и мобильной ширине.

## Документация

- [docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md) — полное техническое задание CodeQuest: каким должен быть продукт (одинаковая копия лежит в backend)
- [docs/PLAN.md](docs/PLAN.md) — план реализации frontend (F0–F11) и статус задач
- [AGENTS.md](AGENTS.md) — правила структуры и кода
- **Контракт backend API** — `docs/API.md` в репозитории `backend` (локально: [../backend/docs/API.md](../backend/docs/API.md)). Форматы ответов и коды ошибок берутся только оттуда.

## Деплой

Vercel. Переменная окружения `NEXT_PUBLIC_API_URL` — production URL API на Render. Production-домен Vercel должен быть в `CORS_ORIGINS` backend.
