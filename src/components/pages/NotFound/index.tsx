"use client";

import { ArrowRight, Home } from "lucide-react";
import Link from "@/components/ui/Link";
import { buttonClassName } from "@/components/ui/Button";
import { CatMascot } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";

/** 404 внутри сайта: на языке адреса, в теме сайта, с выходом на лендинг и в кабинет. */
export default function NotFoundPage() {
  const { t } = useI18n();
  const nf = t.notFoundPage;
  return (
    <main className="grid min-h-dvh flex-1 place-items-center bg-paper-grid px-6 py-16">
      <title>{`${nf.title} · CodeQuest`}</title>
      <div className="flex max-w-md flex-col items-center text-center">
        <CatMascot mood="thinking" size={120} />
        <p className="mt-6 font-mono text-sm text-ink-3">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance text-ink">{nf.title}</h1>
        <p className="mt-3 text-pretty text-ink-2">{nf.text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClassName({ variant: "secondary" })}>
            <Home className="size-4" aria-hidden />
            {nf.home}
          </Link>
          <Link href="/dashboard" className={buttonClassName()}>
            {nf.course}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </main>
  );
}
