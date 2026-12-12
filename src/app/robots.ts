import type { MetadataRoute } from "next";
import { SITE_URL } from "@/i18n/seo";

/** Сайт открыт поисковикам целиком; в sitemap — только публичные страницы (лендинг и вход). */

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
