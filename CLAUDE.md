@AGENTS.md

## Для Claude Code

- Отвечай пользователю на русском.
- Перед кодом сверяйся с `node_modules/next/dist/docs/` — это Next.js 16, API отличается от привычного.
- Работа идёт по [docs/PLAN.md](docs/PLAN.md).
- Дизайн: скиллы `frontend-design` / `ui-ux-pro-max`; проверка в браузере — `webapp-testing`; перед «готово» — `superpowers:verification-before-completion`.
- Новая страница = маршрут в `app/` + папка в `components/pages/<PageName>/` + функции запросов в `lib/api/<domain>.ts` + хуки в `hooks/<domain>/`. Ничего не класть в `utils/`, если для этого есть папка по таблице из AGENTS.md.
- Backend — в отдельном репозитории; здесь его не трогать. Форматы ответов брать из его `docs/API.md`.
