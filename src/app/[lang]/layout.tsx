import type { Metadata, Viewport } from "next";
import { Golos_Text, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { LocaleProvider } from "@/components/layout/LocaleProvider";
import { TopProgressBar } from "@/components/layout/NavProgress";
import { THEME_INIT_SCRIPT } from "@/components/layout/themeScript";
import { ToastProvider } from "@/components/ui/Toast";
import { hasLocale, LOCALES } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import "../globals.css";

const golos = Golos_Text({
  variable: "--font-golos",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = DICTIONARIES[lang];
  return {
    title: { default: meta.title, template: "%s · CodeQuest" },
    description: meta.description,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f7fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1117" },
  ],
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    // data-theme ставит скрипт до отрисовки, поэтому атрибут на сервере и клиенте отличается.
    <html lang={lang} className={`${golos.variable} ${jetbrains.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <TopProgressBar />
        <LocaleProvider locale={lang}>
          <ToastProvider>{children}</ToastProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
