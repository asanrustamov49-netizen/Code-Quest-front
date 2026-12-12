import type ru from "../ru/admin";

/** Админка (/admin): только для роли admin, проверяет backend. */
const ky = {
  lead: "Платформанын жыйынтыгы, окуучулар жана курстардын абалы. Бул бөлүмдү администраторлор гана көрөт.",
  loading: "Админка жүктөлүүдө",
  loadError: "Админканы жүктөө мүмкүн болгон жок",
  forbiddenTitle: "Кирүүгө уруксат жок",
  forbiddenText: "Бул бөлүм администраторлор үчүн гана. Администратордун аккаунту менен кириңиз.",
  toDashboard: "Башкы бетке",
  overview: "Жыйынтык",
  users: "Колдонуучулар",
  usersNote: (admins: number) => `анын ичинде администраторлор: ${admins}`,
  newWeek: "Акыркы 7 күндө жаңылар",
  newWeekNote: "катталуулар",
  activeToday: "Бүгүн активдүү",
  activeTodayNote: "тапшырма чечишти же окушту",
  submissions: "Чечим аракеттери",
  submissionsNote: (lessons: number) => `курстардагы сабактар: ${lessons}`,
  courses: "Курстар",
  coursesLead: "Долбоор окуучуларга көрүнбөйт: курс каталогдон жоголот, прогресс сакталат.",
  coursesCount: (published: number, drafts: number) => `Жарыяланган: ${published}, долбоорлор: ${drafts}`,
  status: { published: "Жарыяланган", draft: "Долбоор" },
  courseMeta: (modules: number, lessons: number) => `Модулдар: ${modules} · сабактар: ${lessons}`,
  publish: "Жарыялоо",
  unpublish: "Жарыялоодон алуу",
  usersTitle: "Колдонуучулар",
  usersShown: (shown: number, total: number) => `Жаңылары көрсөтүлдү: ${shown} / ${total}`,
  columns: { name: "Аты", role: "Ролу", level: "Деңгээл", xp: "XP", lastActive: "Акыркы активдүүлүк", joined: "Катталган" },
  role: { admin: "Админ", student: "Окуучу" },
  never: "азырынча жок",
} satisfies typeof ru;

export default ky;
