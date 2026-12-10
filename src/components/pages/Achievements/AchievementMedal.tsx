import { Award, BookOpen, Brain, Flag, Flame, Mountain, Terminal, type LucideIcon } from "lucide-react";
import { Medal, type CoverTone } from "@/components/ui/Art";

/**
 * Медаль достижения по его `code` из backend (seed achievements). Emoji из поля `icon` не
 * показываем — у платформы своя графика; неизвестный код получает общую медаль.
 */
const MEDALS: Record<string, { icon: LucideIcon; tone: CoverTone }> = {
  first_lesson: { icon: BookOpen, tone: "primary" },
  first_code: { icon: Terminal, tone: "sky" },
  no_hints_5: { icon: Brain, tone: "violet" },
  streak_3: { icon: Flame, tone: "sky" },
  module_done: { icon: Mountain, tone: "primary" },
  project_done: { icon: Flag, tone: "violet" },
};

export function AchievementMedal({ code, earned, size = "md" }: { code: string; earned: boolean; size?: "sm" | "md" | "lg" }) {
  const { icon: Icon, tone } = MEDALS[code] ?? { icon: Award, tone: "primary" as const };
  return (
    <Medal earned={earned} tone={tone} className={size === "sm" ? "size-10" : size === "lg" ? "size-20" : "size-14"}>
      <Icon className={size === "sm" ? "size-4" : size === "lg" ? "size-8" : "size-6"} />
    </Medal>
  );
}
