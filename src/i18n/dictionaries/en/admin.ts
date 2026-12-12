import type ru from "../ru/admin";

/** Админка (/admin): только для роли admin, проверяет backend. */
const en = {
  lead: "Platform summary, learners and course status. Only administrators can see this section.",
  loading: "Loading the admin panel",
  loadError: "Couldn't load the admin panel",
  forbiddenTitle: "No access",
  forbiddenText: "This section is for administrators only. Sign in with an administrator account.",
  toDashboard: "Go to dashboard",
  overview: "Summary",
  users: "Users",
  usersNote: (admins: number) => `administrators: ${admins}`,
  newWeek: "New in 7 days",
  newWeekNote: "sign-ups",
  activeToday: "Active today",
  activeTodayNote: "solved or studied",
  submissions: "Solution attempts",
  submissionsNote: (lessons: number) => `lessons in courses: ${lessons}`,
  courses: "Courses",
  coursesLead: "Learners can't see a draft: the course leaves the catalog, progress is kept.",
  coursesCount: (published: number, drafts: number) => `Published: ${published}, drafts: ${drafts}`,
  status: { published: "Published", draft: "Draft" },
  courseMeta: (modules: number, lessons: number) => `Modules: ${modules} · lessons: ${lessons}`,
  publish: "Publish",
  unpublish: "Unpublish",
  usersTitle: "Users",
  usersShown: (shown: number, total: number) => `Newest shown: ${shown} of ${total}`,
  columns: { name: "Name", role: "Role", level: "Level", xp: "XP", lastActive: "Last active", joined: "Joined" },
  role: { admin: "Admin", student: "Learner" },
  never: "not yet",
} satisfies typeof ru;

export default en;
