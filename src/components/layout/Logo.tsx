import Link from "next/link";
import { cn } from "@/utils/cn";

/** Логотип: знак `{}` на кобальтовом блоке + название с курсором, как в редакторе кода. */
export function Logo({ href = "/", compact, className }: { href?: string; compact?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 rounded-control", className)} aria-label="CodeQuest — на главную">
      <span
        aria-hidden
        className="grid size-9 place-items-center rounded-control bg-primary font-mono text-[15px] font-medium text-on-primary shadow-[0_3px_0_var(--c-primary-edge)]"
      >
        {"{}"}
      </span>
      {!compact && (
        <span aria-hidden className="text-lg font-semibold tracking-tight text-ink">
          CodeQuest<span className="font-mono text-violet">_</span>
        </span>
      )}
    </Link>
  );
}
