import { AuthCtas } from "./AuthCtas";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 sm:px-6 sm:py-20 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="cta-title" className="text-3xl font-semibold tracking-tight text-ink">
            Первый урок — «Первая программа»
          </h2>
          <p className="mt-2 text-lg text-ink-2">Для регистрации нужны имя, email и пароль.</p>
        </div>
        <AuthCtas secondary={false} />
      </div>
    </section>
  );
}
