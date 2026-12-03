import { Logo } from "./Logo";

/** Подвал публичных страниц. */
export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />
        <p className="text-sm text-ink-3">Учебная платформа по программированию. Проект хакатона.</p>
      </div>
    </footer>
  );
}
