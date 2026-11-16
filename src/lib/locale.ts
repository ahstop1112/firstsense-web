import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";

/** Narrow the `[lang]` param to a supported Locale, or 404. */
export function assertLocale(lang: string): Locale {
  if (!isLocale(lang)) notFound();
  return lang;
}
