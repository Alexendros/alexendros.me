"use client";

import { useI18n } from "@/lib/i18n";

const LOCALES = [
  { value: "es" as const, label: "ES", name: "Español" },
  { value: "en" as const, label: "EN", name: "English" },
];

export function LocaleToggle() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="segment" role="group" aria-label={t("localeToggle.groupLabel")}>
      {LOCALES.map((item) => (
        <button
          key={item.value}
          type="button"
          lang={item.value}
          aria-pressed={locale === item.value}
          aria-label={`${item.label} — ${t("localeToggle.select").replace("{locale}", item.name)}`}
          onClick={() => setLocale(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
