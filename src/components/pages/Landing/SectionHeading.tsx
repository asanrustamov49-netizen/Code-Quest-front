import type { ReactNode } from "react";

/** Заголовок секции и пояснение. */
export function SectionHeading({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="text-3xl leading-tight font-semibold tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-4 text-lg leading-relaxed text-ink-2">{children}</p>}
    </div>
  );
}
