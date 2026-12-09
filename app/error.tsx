"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Locale = "es" | "en";

/**
 * Copia local ES/EN para el boundary raíz: no depende de I18nProvider ni de
 * useI18n, de modo que el fallback sigue funcionando aunque el árbol que falla
 * sea el que provee el contexto.
 */
const COPY: Record<Locale, { title: string; description: string; retry: string; home: string }> = {
  es: {
    title: "Algo ha ido mal",
    description: "Se ha producido un error inesperado. Puedes reintentarlo o volver al inicio.",
    retry: "Reintentar",
    home: "Volver al inicio",
  },
  en: {
    title: "Something went wrong",
    description: "An unexpected error occurred. You can try again or go back home.",
    retry: "Try again",
    home: "Back to home",
  },
};

function useErrorLocale(): Locale {
  const [locale, setLocale] = useState<Locale>("es");

  useEffect(() => {
    setLocale(document.documentElement.lang === "en" ? "en" : "es");
  }, []);

  return locale;
}

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = useErrorLocale();
  const copy = COPY[locale];

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error(error);
    }
  }, [error]);

  return (
    <div className="site-shell page-center section">
      <h1 className="headline">{copy.title}</h1>
      <p className="error-text">{copy.description}</p>
      {process.env.NODE_ENV === "development" && error.message ? (
        <pre className="error-block">{error.message}</pre>
      ) : null}
      <div className="btn-group btn-wrapper">
        <Button onClick={() => reset()}>{copy.retry}</Button>
        <Button variant="outline" asChild>
          <Link href={locale === "en" ? "/en" : "/"}>{copy.home}</Link>
        </Button>
      </div>
    </div>
  );
}
