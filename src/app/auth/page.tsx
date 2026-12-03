import type { Metadata } from "next";
import { Suspense } from "react";
import Auth from "@/components/pages/Auth";

export const metadata: Metadata = { title: "Вход и регистрация" };

/** `?mode=register` и `?next=` известны только при запросе — читаются внутри Suspense (cacheComponents). */
export default function Page({ searchParams }: PageProps<"/auth">) {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper-grid" />}>
      <AuthWithParams searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthWithParams({ searchParams }: Pick<PageProps<"/auth">, "searchParams">) {
  const { mode, next } = await searchParams;
  return <Auth initialMode={mode === "register" ? "register" : "login"} next={typeof next === "string" ? next : null} />;
}
