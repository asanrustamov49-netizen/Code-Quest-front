import type { ReactNode } from "react";
import type { Stats, User } from "@/types/auth";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";

/**
 * Каркас защищённых страниц: боковое меню (десктоп) / нижняя панель (телефон), шапка и
 * область содержимого на бумаге в клетку. Данные приходят пропсами от страницы — сама
 * страница получает их хуками (`hooks/`), каркас ничего не запрашивает.
 */
type Props = {
  title: string;
  user: Pick<User, "name"> | null;
  stats: Pick<Stats, "xp" | "level" | "streakCurrent"> | null;
  courseId?: number | null;
  onLogout?: () => void;
  headerActions?: ReactNode;
  /** `wide` — без ограничения ширины (редактор кода, карта курса). */
  width?: "default" | "wide";
  children: ReactNode;
};

export function AppShell({ title, user, stats, courseId = null, onLogout, headerActions, width = "default", children }: Props) {
  return (
    <div className="flex min-h-dvh flex-1">
      <Sidebar stats={stats} courseId={courseId} onLogout={onLogout} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={title} user={user} stats={stats} actions={headerActions} />
        <main
          id="main"
          className="flex-1 bg-paper-grid px-4 pt-5 pb-24 sm:px-6 sm:pt-7 lg:pb-10"
        >
          <div className={width === "wide" ? "mx-auto max-w-[1400px]" : "mx-auto max-w-6xl"}>{children}</div>
        </main>
      </div>
      <MobileNav courseId={courseId} />
    </div>
  );
}
