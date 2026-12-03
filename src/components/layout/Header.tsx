import { Flame, Zap } from "lucide-react";
import type { ReactNode } from "react";
import type { Stats, User } from "@/types/auth";
import { StatChip } from "@/components/ui/StatChip";
import { formatNumber, plural } from "@/utils/format";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  title: string;
  user: Pick<User, "name"> | null;
  stats: Pick<Stats, "xp" | "level" | "streakCurrent"> | null;
  /** Дополнительные действия справа (например, кнопка AI Mentor в уроке). */
  actions?: ReactNode;
};

/** Верхняя строка: заголовок страницы, серия и XP, тема, аватар. На телефоне — с логотипом. */
export function Header({ title, user, stats, actions }: Props) {
  const initial = user?.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Logo href="/dashboard" compact className="lg:hidden" />
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold text-ink sm:text-xl">{title}</h1>

        {stats && (
          <div className="flex items-center gap-2">
            <StatChip
              icon={<Flame />}
              tone={stats.streakCurrent > 0 ? "warning" : "neutral"}
              value={stats.streakCurrent}
              label={`Серия: ${stats.streakCurrent} ${plural(stats.streakCurrent, ["день", "дня", "дней"])} подряд`}
            />
            <StatChip
              icon={<Zap />}
              tone="violet"
              value={formatNumber(stats.xp)}
              label={`${formatNumber(stats.xp)} XP, уровень ${stats.level}`}
            />
          </div>
        )}
        {actions}
        <ThemeToggle />
        {user && (
          <span
            aria-label={user.name}
            className="hidden size-9 place-items-center rounded-full bg-violet-soft text-sm font-semibold text-violet sm:grid"
          >
            {initial}
          </span>
        )}
      </div>
    </header>
  );
}
