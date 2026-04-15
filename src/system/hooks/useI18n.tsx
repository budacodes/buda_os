import { useSystemStore } from "@/store/useSystemStore";
import { translations } from "@/i18n/translations";

type TranslationValue =
  | string
  | { [key: string]: TranslationValue };

export function useI18n() {
  const locale = useSystemStore((s) => s.locale);

  function t(key: string): string {
    const keys = key.split(".");
    let value: TranslationValue = translations[locale];

    for (const k of keys) {
      if (
        typeof value === "object" &&
        value !== null &&
        k in value
      ) {
        value = value[k];
      } else {
        return key;
      }
    }

    return typeof value === "string" ? value : key;
  }

  return { t, locale };
}
