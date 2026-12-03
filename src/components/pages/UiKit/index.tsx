"use client";

import { Play, Sparkles } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button, type ButtonState } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckMark } from "@/components/ui/CheckMark";
import { Input } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useToast } from "@/components/ui/Toast";
import { XpGain } from "@/components/ui/XpGain";

/** Витрина: все примитивы и игровые отклики в одном месте, со светлой и тёмной темой. */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export default function UiKit() {
  const toast = useToast();
  const [checkState, setCheckState] = useState<ButtonState>("idle");
  const [progress, setProgress] = useState(42);
  const [xp, setXp] = useState({ total: 1240, gain: 0, key: 0 });

  const runCheck = (ok: boolean) => {
    setCheckState("loading");
    setTimeout(() => {
      setCheckState(ok ? "success" : "error");
      if (ok) {
        setProgress((p) => Math.min(100, p + 8));
        setXp((x) => ({ total: x.total + 15, gain: 15, key: x.key + 1 }));
        toast.show({ kind: "xp", title: "+15 XP", description: "Задание решено без подсказок — бонус ×1,5" });
      } else {
        toast.show({ kind: "error", title: "Пройдено тестов: 1 из 3", description: "Посмотрите, что вернула функция во втором тесте." });
      }
      setTimeout(() => setCheckState("idle"), 1600);
    }, 900);
  };

  return (
    <AppShell
      title="Дизайн-система"
      user={{ name: "Демо" }}
      stats={{ xp: xp.total, level: 5, streakCurrent: 6 }}
      courseId={1}
      onLogout={() => toast.show({ kind: "success", title: "Это витрина — выход не выполняется" })}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-8">
          <Section title="Продолжить обучение">
            <Card variant="accent" padding="lg" className="relative">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-ink-3">Модуль 2 · урок 7 из 16</p>
                  <p className="mt-1 text-xl font-semibold text-ink">
                    Циклы <code className="rounded bg-violet-soft px-1.5 font-mono text-[0.9em] text-violet">for</code> и{" "}
                    <code className="rounded bg-violet-soft px-1.5 font-mono text-[0.9em] text-violet">while</code>
                  </p>
                </div>
                <Badge tone="violet">Текущий</Badge>
              </div>
              <ProgressBar className="mt-5" value={progress} label="Курс JavaScript" showLabel />
              <div className="relative mt-5 inline-flex">
                <XpGain key={xp.key} amount={xp.gain} />
                <Button size="lg" icon={<Play className="size-4" />}>
                  Продолжить урок
                </Button>
              </div>
            </Card>
          </Section>

          <Section title="Кнопки и состояния">
            <Card className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-3">
                <Button>Основная</Button>
                <Button variant="violet" icon={<Sparkles className="size-4" />}>
                  Подсказка
                </Button>
                <Button variant="secondary">Вторичная</Button>
                <Button variant="ghost">Тихая</Button>
                <Button disabled>Недоступна</Button>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button state="loading">Проверяем…</Button>
                <Button state="success">Верно</Button>
                <Button state="error" variant="secondary">
                  Ошибка
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
                <Button state={checkState} onClick={() => runCheck(true)}>
                  {checkState === "loading" ? "Проверяем…" : checkState === "success" ? "Верно" : "Проверить (верно)"}
                </Button>
                <Button variant="secondary" state={checkState === "success" ? "idle" : checkState} onClick={() => runCheck(false)}>
                  Проверить (ошибка)
                </Button>
              </div>
            </Card>
          </Section>

          <Section title="Поля ввода">
            <Card className="grid gap-4 sm:grid-cols-2">
              <Input label="Email" type="email" placeholder="name@mail.ru" autoComplete="email" />
              <Input label="Пароль" type="password" error="Пароль — от 8 символов" defaultValue="123" />
              <Input label="Имя" hint="Так вас увидят в профиле" placeholder="Айгерим" />
              <Input label="Недоступно" disabled defaultValue="demo@codequest.dev" />
            </Card>
          </Section>
        </div>

        <div className="flex flex-col gap-8">
          <Section title="Прогресс">
            <Card className="flex flex-col gap-4">
              <ProgressBar value={23} max={30} label="Дневная цель" valueText="23 из 30 XP" showLabel tone="sky" />
              <ProgressBar value={240} max={450} label="До уровня 6" valueText="240 из 450 XP" showLabel tone="violet" />
              <ProgressBar value={100} label="Модуль «Основы»" showLabel tone="success" />
            </Card>
          </Section>

          <Section title="Метки">
            <Card className="flex flex-wrap gap-2">
              <Badge>Теория</Badge>
              <Badge tone="primary">Код</Badge>
              <Badge tone="sky">+10 XP</Badge>
              <Badge tone="violet">Текущий</Badge>
              <Badge tone="success">
                <CheckMark className="size-3.5" animated={false} /> Пройден
              </Badge>
              <Badge tone="warning">Серия 6 дней</Badge>
              <Badge tone="danger">Не прошёл</Badge>
            </Card>
          </Section>

          <Section title="Уведомления">
            <Card className="flex flex-wrap gap-3">
              <Button variant="secondary" size="sm" onClick={() => toast.show({ kind: "xp", title: "+15 XP", description: "Задание решено" })}>
                XP
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => toast.show({ kind: "achievement", title: "Новое достижение: «Первый код»", description: "Решите первую задачу на написание кода." })}
              >
                Достижение
              </Button>
              <Button variant="secondary" size="sm" onClick={() => toast.show({ kind: "success", title: "Урок завершён", description: "Открыт следующий: «Функции»" })}>
                Урок завершён
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => toast.show({ kind: "error", title: "Нет связи с сервером", description: "Проверьте интернет и попробуйте ещё раз." })}
              >
                Ошибка
              </Button>
            </Card>
          </Section>

          <Section title="Код">
            <Card padding="none" className="overflow-hidden">
              <pre className="overflow-x-auto bg-sunken p-4 font-mono text-[14px] leading-6 text-ink">
                <code>{`for (let i = 1; i <= 3; i++) {\n  console.log("Шаг " + i);\n}`}</code>
              </pre>
            </Card>
          </Section>
        </div>
      </div>
    </AppShell>
  );
}
