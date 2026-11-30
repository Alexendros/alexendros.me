"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export default function Error({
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
      <h1 className="headline">{t("errors.errorTitle")}</h1>
      <p className="error-text">{t("errors.errorDesc")}</p>
      {process.env.NODE_ENV === "development" && error.message ? (
        <pre className="error-block">{error.message}</pre>
      ) : null}
      <div className="btn-group btn-wrapper">
        <Button onClick={() => reset()}>{t("errors.errorRetry")}</Button>
        <Button variant="outline" asChild>
          <Link href="/">{t("errors.errorCta")}</Link>
        </Button>
      </div>
    </div>
  );
}
