import type { Metadata } from "next";
import Landing from "@/components/pages/Landing";
import { hasLocale } from "@/i18n/config";
import { publicPage } from "@/i18n/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? publicPage(lang) : {};
}

export default function Page() {
  return <Landing />;
}
