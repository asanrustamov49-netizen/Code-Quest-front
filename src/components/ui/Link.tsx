"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Ссылка next/link, которая добавляет к внутреннему пути язык страницы. */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const { path } = useI18n();
  return <NextLink href={typeof href === "string" ? path(href) : href} {...props} />;
}
