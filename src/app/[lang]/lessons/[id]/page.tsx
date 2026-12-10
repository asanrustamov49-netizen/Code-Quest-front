import type { Metadata } from "next";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { Suspense } from "react";
import LessonPage from "@/components/pages/Lesson";

export async function generateMetadata({ params }: PageProps<"/[lang]/lessons/[id]">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.lesson };
}

export default function Page({ params }: PageProps<"/[lang]/lessons/[id]">) {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper-grid" />}>
      <LessonWithParams params={params} />
    </Suspense>
  );
}

async function LessonWithParams({ params }: Pick<PageProps<"/[lang]/lessons/[id]">, "params">) {
  const { id } = await params;
  return <LessonPage key={id} lessonId={/^[1-9]\d{0,9}$/.test(id) ? Number(id) : null} />;
}
