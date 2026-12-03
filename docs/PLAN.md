# CodeQuest Web — план

Требования к продукту — [PROJECT_SPEC.md](PROJECT_SPEC.md) (полное ТЗ). Этот файл — только порядок реализации web-клиента.

Старт после готовности backend (задачи B0–B10 в репозитории backend, `docs/PLAN.md`). Типы ответов берём из backend `docs/API.md`.

Каждая страница = `src/app/<route>/page.tsx` + `src/components/pages/<PageName>/` + функции запросов в `src/lib/api/<domain>.ts` + хуки в `src/hooks/<domain>/`.

> **Состояние backend (2026-12-03):** все эндпоинты B2–B9 описаны в backend `docs/API.md`. F1–F4 проверены только против локального backend (PGlite, база в памяти): `codequest-api.onrender.com` отвечает `503 Service Suspended` (сервис приостановлен владельцем). Эндпоинта выхода и флага `requires_password_change` в API нет.
>
> **В F0:** `.gitignore` сейчас игнорирует все `.env*` — добавить исключение `!.env.example`, иначе шаблон не попадёт в git.

## Дизайн-система (принято 2026-12-03)

Направление «Чертёж»: светлая бумага в клетку (`bg-paper-grid`), кобальт — основной, голубой — прогресс, фиолетовый — текущее и награды. Игровые отклики — только на действие ученика: кнопки «нажимаются» (нижняя грань), `+XP` всплывает (`XpGain`), галочка рисуется (`CheckMark`), полосы прогресса дорастают, уведомления XP / достижений / ошибок (`useToast`). Шрифты: Golos Text (интерфейс), JetBrains Mono (код). Светлая и тёмная темы — токены в `app/globals.css`, переключение `data-theme` на `<html>`. Карта курса (F4) — своя схема-трасса.

- Цвета в компонентах — только токены (`bg-surface`, `text-ink`, `border-line`, `bg-primary`…), без hex.
- `components/ui`: Button (idle / loading / success / error / disabled), Card, Input, ProgressBar, Badge, StatChip, XpGain, CheckMark, Toast.
- `components/layout`: AppShell (Sidebar на десктопе, MobileNav на телефоне, Header с серией и XP), ThemeToggle, Logo.
- Витрина всех компонентов — `/ui-kit` (только `npm run dev`, в production — 404).

## Must have (сценарий демо)

- [x] **F0. Основа:** `.env.example` (`NEXT_PUBLIC_API_URL`), `lib/api/client.ts` (fetch-клиент и тип ошибки API), хранение токена, `types/`, `components/ui` (Button со всеми состояниями, Card, Input, ProgressBar, Badge), `components/layout/AppShell`, палитра синий/голубой + фиолетовый, метаданные и `lang="ru"`.
- [x] **F1. Landing** `/` — описание, преимущества, CTA «Начать обучение».
- [x] **F2. Auth** `/auth` — вход/регистрация; редирект с защищённых страниц (`?next=`, только внутренние пути). Решения: кнопки «Войти в демо-аккаунт» нет (демо-аккаунт в API зависит от `DEMO_USER_PASSWORD` backend, отдельного эндпоинта нет); выход — удаление токена на клиенте и переход на чистый `/auth`; истёкший токен (401) — на `/auth?next=…`; ещё не готовые разделы в навигации выключены с пометкой «скоро».
- [x] **F3. Dashboard** `/dashboard` — «Продолжить урок», % курса, дневная цель, streak, XP/уровень, последние достижения, рекомендация следующего шага. Данные: `/auth/me`, `/stats`, `/courses` + `/courses/:id`, `/progress`, `/achievements`, `/projects`; дневная цель меняется на месте через `PATCH /auth/me`. Кнопка «Продолжить» и быстрые переходы в разделы выключены с пометкой «скоро», пока нет страниц урока (F5), карты курса (F4), проектов (F9) и Arena (F11).
- [x] **F4. Learning Path** `/courses/[id]` — модули и уроки: завершён / текущий / закрыт. Данные: `GET /courses/:id`, `GET /progress?courseId`, `GET /projects` (мини-проект показан после своего `requiredModule`). Следующий урок — `nextLessonId`, «вы здесь» — если он же `lastLessonId`. Уроки и проекты пока не ссылки: кнопка «Открыть урок» выключена с пометкой «скоро» до F5. Пункт меню «Карта курса» и ссылки с Dashboard ведут сюда; несуществующий курс (`404` / нечисловой id) — экран «Курс не найден».
- [ ] **F5. Lesson** `/lessons/[id]` — теория (markdown) + задания: выбор варианта, пропуск, предсказание вывода, вопрос на понимание.
- [ ] **F6. Code Editor** (внутри урока) — условие, редактор (CodeMirror/Monaco), «Проверить», список тестов ✅/❌ с expected/actual, тост с +XP и новыми достижениями.

## Should have

- [ ] **F7. AI Mentor** — боковая панель в уроке: «Подсказка», «Объясни ошибку», «Объясни код»; пометка про возможные ошибки AI.
- [ ] **F8. Achievements** `/achievements` — XP, уровень, каталог достижений, статистика.
- [ ] **F9. Projects** `/projects`, `/projects/[id]` — этапы, чек-лист, сдача кода.
- [ ] **F10. Profile / Settings** `/profile` — имя, аватар/персонаж, дневная цель, выход.

## Could have

- [ ] **F11. Code Arena** `/arena` — задачи без AI, разбор после решения.
- [ ] Тёмная тема.

## Деплой и демо

- [ ] Vercel: `NEXT_PUBLIC_API_URL` → Render, домен добавлен в `CORS_ORIGINS` backend.
- [ ] Прогон сценария на production URL на десктопе и телефоне.
