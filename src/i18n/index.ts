import type { Locale } from "./config";
import type { LocalizedString } from "@/content/schema";
import en, { type Dictionary } from "./dictionaries/en";
import zh from "./dictionaries/zh";

const dictionaries: Record<Locale, Dictionary> = { en, zh };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Resolve a LocalizedString from content JSON. */
export function t(value: LocalizedString, locale: Locale): string {
  return value[locale];
}

export * from "./config";
export type { Dictionary };
