"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { LocaleLink } from "@/components/locale-link";
import { useI18n } from "@/lib/i18n";

export default function OpinionError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error(error);
    }
  }, [error]);

  return (
    <div className="site-shell page-center section">
      <h1 className="headline">{t("errors.articleErrorTitle")}</h1>
      <p className="error-text">{t("errors.articleErrorDesc")}</p>
      <div className="btn-group btn-wrapper">
        <Button onClick={() => reset()}>{t("errors.errorRetry")}</Button>
        <Button variant="outline" asChild>
          <LocaleLink href="/opinion">{t("errors.articleErrorCta")}</LocaleLink>
        </Button>
      </div>
    </div>
  );
}
