import type { Metadata } from "next";
import { Suspense } from "react";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import Mentor from "@/components/pages/Mentor";

export async function generateMetadata({ params }: PageProps<"/[lang]/mentor/[[...chat]]">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.mentor };
}

/** `/mentor` — новый чат, `/mentor/<id>` — сохранённый. id не известен при сборке: страница читает адрес на клиенте, поэтому Suspense. */
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      <Mentor />
    </Suspense>
  );
}
