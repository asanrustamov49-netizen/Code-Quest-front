/**
 * Смена темы «растеканием»: новая тема расходится мягким жидким кругом от точки нажатия
 * (View Transitions API). На телефонах и планшетах, где API нет или движение выключено,
 * тема меняется мгновенно и без вспышки: на один кадр отключаются CSS-переходы цветов,
 * чтобы элементы не перекрашивались вразнобой.
 */
let last: { x: number; y: number } | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", (e) => (last = { x: e.clientX, y: e.clientY }), { capture: true, passive: true });
}

type DocWithVT = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

/** Мгновенная смена: переходы выключены, пока браузер не отрисует новую тему. */
function applyInstantly(apply: () => void) {
  const html = document.documentElement;
  html.classList.add("theme-switching");
  apply();
  // принудительный пересчёт стилей, затем два кадра — переходы возвращаются уже после отрисовки
  void html.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove("theme-switching")));
}

export function withThemeTransition(apply: () => void, origin?: { x: number; y: number }) {
  const doc = document as DocWithVT;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";
  // мобильные браузеры снимают снимок страницы с задержкой и маской — отсюда вспышка; там тема меняется сразу
  const touch = matchMedia("(pointer: coarse), (max-width: 1023px)").matches;
  if (!doc.startViewTransition || reduce || touch) {
    applyInstantly(apply);
    return;
  }
  const point = origin ?? last ?? { x: innerWidth / 2, y: 0 };
  // радиус до самого дальнего угла экрана + запас на мягкий край
  const r = Math.hypot(Math.max(point.x, innerWidth - point.x), Math.max(point.y, innerHeight - point.y)) + 160;
  const root = document.documentElement.style;
  root.setProperty("--vt-x", `${point.x}px`);
  root.setProperty("--vt-y", `${point.y}px`);
  root.setProperty("--vt-r", `${r}px`);
  document.documentElement.classList.add("theme-vt");
  doc.startViewTransition(apply).finished.finally(() => document.documentElement.classList.remove("theme-vt"));
}
