import type { ReactNode } from "react";

/** Заголовок секции: короткая пометка-комментарий, заголовок, пояснение. */
export function SectionHeading({ id, note, title, children }: { id: string; note: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-sm text-violet">{`// ${note}`}</p>
      <h2 id={id} className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-4 text-lg leading-relaxed text-ink-2">{children}</p>}
    </div>
  );
}
