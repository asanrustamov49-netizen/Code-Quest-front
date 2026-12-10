"use client";

import { Segmented } from "@/components/ui/Segmented";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useAppearance } from "@/hooks/settings/useAppearance";

/** Плотность, скорость и форма снега — общие для меню в шапке и страницы настроек. */
export function SnowOptions({ className = "flex flex-col gap-3" }: { className?: string }) {
  const { t } = useI18n();
  const h = t.settings.holiday;
  const { appearance, set } = useAppearance();
  const off = appearance.snow === "off";
  return (
    <div className={className}>
      <Segmented label={h.density.label} value={appearance.density} disabled={off} onChange={(v) => set("density", v)} options={(["light", "medium", "heavy"] as const).map((v) => ({ value: v, label: h.density[v] }))} />
      <Segmented label={h.speed.label} value={appearance.speed} disabled={off} onChange={(v) => set("speed", v)} options={(["slow", "normal", "fast"] as const).map((v) => ({ value: v, label: h.speed[v] }))} />
      <Segmented label={h.flake.label} value={appearance.flake} disabled={off} onChange={(v) => set("flake", v)} options={(["dots", "flakes"] as const).map((v) => ({ value: v, label: h.flake[v] }))} />
    </div>
  );
}
