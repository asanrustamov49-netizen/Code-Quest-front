import { AuthCtas } from "./AuthCtas";
import { HeroQuiz } from "./HeroQuiz";

export function Hero() {
  return (
    <section className="bg-paper-grid">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <p className="font-mono text-sm text-violet">{"// курс «JavaScript с нуля»"}</p>
          <h1 className="mt-4 max-w-xl text-[2.5rem] leading-[1.08] font-semibold tracking-tight text-ink sm:text-6xl">
            Учитесь программировать на настоящих задачах
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-2">
            Короткие уроки, код, который проверяется тестами, и AI-наставник, который подсказывает, а не решает за вас.
            За каждый шаг — XP, уровни и серия дней подряд.
          </p>
          <AuthCtas className="mt-8" />
        </div>
        <div className="flex justify-center lg:justify-end">
          <HeroQuiz />
        </div>
      </div>
    </section>
  );
}
