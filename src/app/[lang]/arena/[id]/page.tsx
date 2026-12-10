import type { Metadata } from "next";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { Suspense } from "react";
import ArenaTaskPage from "@/components/pages/ArenaTask";

export async function generateMetadata({ params }: PageProps<"/[lang]/arena/[id]">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.arenaTask };
}

export default function Page({ params }: PageProps<"/[lang]/arena/[id]">) {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper-grid" />}>
      <TaskWithParams params={params} />
    </Suspense>
  );
}

async function TaskWithParams({ params }: Pick<PageProps<"/[lang]/arena/[id]">, "params">) {
  const { id } = await params;
  return <ArenaTaskPage key={id} taskId={/^[1-9]\d{0,9}$/.test(id) ? Number(id) : null} />;
}
