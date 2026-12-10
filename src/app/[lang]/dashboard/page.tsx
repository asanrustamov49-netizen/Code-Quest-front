import type { Metadata } from "next";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import Dashboard from "@/components/pages/Dashboard";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.dashboard };
}

export default function Page() {
  return <Dashboard />;
}
