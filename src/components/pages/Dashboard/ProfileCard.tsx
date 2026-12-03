import { CalendarDays, Globe, LogOut, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Me } from "@/types/auth";
import { formatDate } from "@/utils/format";

export function ProfileCard({ me, onLogout }: { me: Me; onLogout: () => void }) {
  const { user, profile, stats } = me;
  const initial = user.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <Card variant="plain">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-violet-soft text-lg font-semibold text-violet" aria-hidden>
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{user.name}</p>
          <p className="text-sm text-ink-3">Уровень {stats.level}</p>
        </div>
      </div>
      <dl className="mt-4 flex flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 text-ink-2">
          <dt>
            <Mail className="size-4 text-ink-3" aria-hidden />
            <span className="sr-only">Email</span>
          </dt>
          <dd className="min-w-0 truncate">{user.email}</dd>
        </div>
        <div className="flex items-center gap-2 text-ink-2">
          <dt>
            <Globe className="size-4 text-ink-3" aria-hidden />
            <span className="sr-only">Часовой пояс</span>
          </dt>
          <dd className="font-mono">{profile.timezone}</dd>
        </div>
        <div className="flex items-center gap-2 text-ink-2">
          <dt>
            <CalendarDays className="size-4 text-ink-3" aria-hidden />
            <span className="sr-only">Дата регистрации</span>
          </dt>
          <dd>В CodeQuest с {formatDate(user.createdAt)}</dd>
        </div>
      </dl>
      <div className="mt-4 lg:hidden">
        <Button variant="secondary" fullWidth icon={<LogOut className="size-4" />} onClick={onLogout}>
          Выйти из аккаунта
        </Button>
      </div>
    </Card>
  );
}
