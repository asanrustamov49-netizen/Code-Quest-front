import type { Metadata } from "next";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import Achievements from "@/components/pages/Achievements";

export async function generateMetadata({ params }: PageProps<"/[lang]/achievements">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.achievements };
}

export default function Page() {
  return <Achievements />;
}
