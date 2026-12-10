import type { Metadata } from "next";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { Suspense } from "react";
import Auth from "@/components/pages/Auth";

export async function generateMetadata({ params }: PageProps<"/[lang]/auth">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.auth };
}

/** `?mode=register` и `?next=` известны только при запросе — читаются внутри Suspense (cacheComponents). */
export default function Page({ searchParams }: PageProps<"/[lang]/auth">) {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper-grid" />}>
      <AuthWithParams searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthWithParams({ searchParams }: Pick<PageProps<"/[lang]/auth">, "searchParams">) {
  const { mode, next } = await searchParams;
  return <Auth initialMode={mode === "register" ? "register" : "login"} next={typeof next === "string" ? next : null} />;
}
