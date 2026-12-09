import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { I18nProvider, type Locale } from "@/lib/i18n";

/** SSR sin RTL: el provider resuelve el diccionario con `forcedLocale`. */
export function renderWithI18n(ui: ReactElement, locale: Locale = "es"): string {
  return renderToStaticMarkup(<I18nProvider forcedLocale={locale}>{ui}</I18nProvider>);
}
