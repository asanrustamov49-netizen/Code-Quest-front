import { notFound } from "next/navigation";

/** Любой неизвестный адрес внутри языка → оформленная 404 из `[lang]/not-found.tsx`. */
export default function Page() {
  notFound();
}
