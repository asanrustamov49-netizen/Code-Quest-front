import type { Metadata } from "next";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { Suspense } from "react";
import ProjectDetailPage from "@/components/pages/ProjectDetail";

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[id]">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.project };
}

export default function Page({ params }: PageProps<"/[lang]/projects/[id]">) {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper-grid" />}>
      <ProjectWithParams params={params} />
    </Suspense>
  );
}

async function ProjectWithParams({ params }: Pick<PageProps<"/[lang]/projects/[id]">, "params">) {
  const { id } = await params;
  return <ProjectDetailPage key={id} projectId={/^[1-9]\d{0,9}$/.test(id) ? Number(id) : null} />;
}
