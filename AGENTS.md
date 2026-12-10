<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md — CodeQuest Web (frontend)

Правила для любых AI-агентов и людей в этом репозитории. Блок выше генерирует `next dev` — не удалять и не править; наши правила — ниже.

CodeQuest — игровая платформа для изучения программирования (хакатон). Полное ТЗ: [docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md). План: [docs/PLAN.md](docs/PLAN.md).

## Перед реализацией новой функции
- **Сверься с [docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md)** (что требует ТЗ, включая пункты «требует уточнения») **и с [docs/PLAN.md](docs/PLAN.md)** (порядок, объём задачи, уже принятые решения). Форматы данных — только из backend `docs/API.md`.
- Если ТЗ, PLAN и API.md противоречат друг другу или функции нет ни в одном из них — сначала сообщи о противоречии, не придумывай поведение.
- `docs/PROJECT_SPEC.md` — одинаковая копия в backend и frontend. Менять только вместе, в обоих репозиториях.

Это **отдельный репозиторий frontend**. Backend (Express API на Render) — в своём репозитории; контракт API — его `docs/API.md`. Фронт **никогда** не ходит в БД/Supabase напрямую — только в REST API по `NEXT_PUBLIC_API_URL`.

## Язык
Общение и документация — на русском. Идентификаторы в коде — на английском. Тексты интерфейса — только через словари `src/i18n/dictionaries/` на трёх языках (ky, ru, en) и хук `useI18n()`; ссылки — через `@/components/ui/Link` (добавляет `/<lang>`). Код и данные пользователя не переводятся.

## Стек
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind 4. Деплой — Vercel.

## Структура `src/`

| Папка | Что лежит | Чего там быть НЕ должно |
|---|---|---|
| `app/` | **только** маршруты: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`. `page.tsx` — тонкая обёртка: импортирует компонент из `components/pages/<PageName>` и рендерит его | вёрстка, логика, запросы |
| `components/pages/<PageName>/` | вёрстка конкретной страницы, **одна папка на страницу**: `Landing/`, `Auth/`, `Dashboard/`, `LearningPath/`, `Lesson/`, `CodeEditor/`, `Projects/`, `Arena/`, `Achievements/`, `Profile/`. Внутри — `index.tsx` и подкомпоненты этой страницы (`DashboardStreakCard.tsx` и т.п.) | `fetch`, прямые вызовы `lib/api`, `async`-функции |
| `components/layout/` | каркас приложения: `Header`, `Sidebar`, `Footer`, `AppShell` | — |
| `components/ui/` | переиспользуемые примитивы без бизнес-логики: `Button`, `Card`, `Input`, `Badge`, `ProgressBar`, `Modal` | запросы, доменная логика |
| `lib/api/` | **HTTP-слой без React.** `lib/api/client.ts` — базовый fetch-клиент: `NEXT_PUBLIC_API_URL`, заголовок `Authorization: Bearer`, разбор `{ data }` / `{ error: { code, message, details? } }`, выброс типизированной ошибки API. `lib/api/<domain>.ts` — обычные async-функции запросов по доменам (`lib/api/courses.ts` → `getCourses()`, `lib/api/exercises.ts` → `submitExercise(id, answer)`) | хуки, `useState`/`useEffect`, вёрстка, UI-состояния |
| `hooks/` | **React-хуки, управляющие асинхронными операциями**: вызывают функции из `lib/api/`, держат состояния загрузки / успеха / ошибки / данных, делают мутации и обновления после них. Файлы — `hooks/<domain>/use<Action>.ts` (`hooks/courses/useCourses.ts`, `hooks/exercises/useSubmitExercise.ts`, `hooks/auth/useLogin.ts`) | прямой `fetch`, URL API, вёрстка |
| `types/` | TS-типы ответов API (зеркало контракта backend) | — |
| `i18n/` | `config.ts` (языки ky/ru/en, cookie, хелперы путей) и `dictionaries/<ns>.ts` — тексты интерфейса `{ ru, ky, en }`, `ky`/`en` через `satisfies typeof ru` | компоненты, запросы |
| `utils/` | **только** мелкие синхронные чистые хелперы (`formatXp`, `cn`) | вёрстка, запросы, логика. Не сваливать сюда код! |

Пример маршрута:

```tsx
// src/app/dashboard/page.tsx
import Dashboard from "@/components/pages/Dashboard";
export default function Page() { return <Dashboard />; }
```

## Правила
- Цепочка запроса: компонент → хук из `hooks/` → функция из `lib/api/` → `lib/api/client.ts` → backend. Звенья не пропускать.
- В компонентах нет `fetch`, `async` и прямых вызовов `lib/api/` — только хук из `hooks/`.
- `fetch` вызывается только в `lib/api/client.ts`. Хуки не знают URL и формат ответа backend — это работа `lib/api/`.
- Каждая кнопка с действием имеет состояния: загрузка, успех, ошибка, недоступна.
- Ошибки API показываются по `error.message` из ответа backend.
- Токен — JWT, передаётся в `Authorization: Bearer`. Защищённые страницы редиректят на `/auth` без токена.
- Палитра: синий/голубой основной, фиолетовый акцент. Тёмная тема — если успеваем. Адаптив под мобильные обязателен.
- Анимации — умеренно, только где помогают понять действие.
- Блок AI Mentor всегда показывает пометку «ответ AI может содержать ошибки».

## Команды

```bash
npm run dev        # http://localhost:3000
npm run lint
npm run build
```

## Перед тем как сказать «готово»
- `npm run lint` и `npm run build` проходят.
- Страница проверена в браузере на десктопе и мобильной ширине.
