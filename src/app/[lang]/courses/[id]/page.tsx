import type { Metadata } from "next";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { Suspense } from "react";
import LearningPath from "@/components/pages/LearningPath";

export async function generateMetadata({ params }: PageProps<"/[lang]/courses/[id]">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.course };
}

export default function Page({ params }: PageProps<"/[lang]/courses/[id]">) {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper-grid" />}>
      <LearningPathWithParams params={params} />
    </Suspense>
  );
}

async function LearningPathWithParams({ params }: Pick<PageProps<"/[lang]/courses/[id]">, "params">) {
  const { id } = await params;
  return <LearningPath courseId={/^[1-9]\d{0,9}$/.test(id) ? Number(id) : null} />;
}
