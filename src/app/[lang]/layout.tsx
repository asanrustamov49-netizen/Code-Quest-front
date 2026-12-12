import type { Metadata, Viewport } from "next";
import { Golos_Text, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { DictionaryProvider } from "@/components/layout/DictionaryProvider";
import { LocaleProvider } from "@/components/layout/LocaleProvider";
import { TopProgressBar } from "@/components/layout/NavProgress";
import { THEME_INIT_SCRIPT } from "@/components/layout/themeScript";
import { ToastProvider } from "@/components/ui/Toast";
import { hasLocale, LOCALES } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { OG_LOCALE, SITE_URL } from "@/i18n/seo";
import "../globals.css";

const golos = Golos_Text({
  variable: "--font-golos",
  // cyrillic-ext — буквы ң, ө, ү для кыргызского; latin-ext не нужен ни одному из трёх языков
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  // моноширинный нужен только в примерах кода ниже первого экрана — не грузить заранее
  preload: false,
  display: "swap",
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
    metadataBase: new URL(SITE_URL),
    applicationName: "CodeQuest",
    robots: { index: true, follow: true },
    openGraph: { type: "website", siteName: "CodeQuest", title: meta.title, description: meta.description, locale: OG_LOCALE[lang], url: `/${lang}` },
    twitter: { card: "summary", title: meta.title, description: meta.description },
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
          <DictionaryProvider locale={lang}>
            <ToastProvider>{children}</ToastProvider>
          </DictionaryProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
