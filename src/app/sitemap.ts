import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/config";
import { languageUrls, SITE_URL } from "@/i18n/seo";

/** Публичные страницы на трёх языках, у каждой — ссылки на остальные языки. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/auth", priority: 0.6, changeFrequency: "monthly" as const },
  ];
  return pages.flatMap(({ path, priority, changeFrequency }) =>
    LOCALES.map((lang) => ({
      url: `${SITE_URL}/${lang}${path}`,
      lastModified: new Date(),
      changeFrequency,
      priority,
      alternates: { languages: languageUrls(path) },
    })),
  );
}
