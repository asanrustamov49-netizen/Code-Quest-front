import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { HeaderAuth } from "./AuthCtas";

const LINKS = [
  { href: "#path", label: "Курс" },
  { href: "#practice", label: "Практика" },
  { href: "#mentor", label: "AI-наставник" },
  { href: "#projects", label: "Проекты" },
];

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Logo className="mr-auto" />
        <nav aria-label="Разделы страницы" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="whitespace-nowrap rounded-control px-3 py-2 text-sm text-ink-2 hover:bg-sunken hover:text-ink">
              {link.label}
            </a>
          ))}
        </nav>
        <ThemeToggle />
        <HeaderAuth />
      </div>
    </header>
  );
}
