import type { Metadata } from "next";
import { hasLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";
import Notifications from "@/components/pages/Notifications";

export async function generateMetadata({ params }: PageProps<"/[lang]/notifications">): Promise<Metadata> {
  const { lang } = await params;
  return { title: DICTIONARIES[hasLocale(lang) ? lang : "ru"].meta.pages.notifications };
}

export default function Page() {
  return <Notifications />;
}
