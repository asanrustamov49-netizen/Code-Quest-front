"use client";

import { useI18n } from "@/hooks/i18n/useI18n";
function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-card border border-line bg-surface ${className}`} />;
}

export function DashboardSkeleton() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label={t.dashboard.loading}>
      <div className="flex flex-col gap-2">
        <div className="h-4 w-32 animate-pulse rounded bg-sunken" />
        <div className="h-8 w-64 max-w-full animate-pulse rounded bg-sunken" />
      </div>
      <Block className="h-40" />
      <div className="grid gap-4 md:grid-cols-3">
        <Block className="h-44" />
        <Block className="h-44" />
        <Block className="h-44" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Block className="h-80" />
        <Block className="h-80" />
      </div>
    </div>
  );
}
