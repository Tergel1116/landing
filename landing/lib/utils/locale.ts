import type { Locale } from "@/lib/cms/types";

export function resolveLocale(input?: string | string[] | null): Locale {
  const value = Array.isArray(input) ? input[0] : input;
  return value === "en" ? "en" : "mn";
}

export function withLocale(path: string, locale: Locale) {
  return locale === "en" ? `${path}?lang=en` : path;
}

export function localized(
  locale: Locale,
  mn: string | null | undefined,
  en: string | null | undefined,
) {
  if (locale === "en" && en) {
    return en;
  }
  return mn || en || "";
}
