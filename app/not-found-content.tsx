"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function NotFoundContent() {
  const { t } = useI18n();

  return (
    <div className="site-shell page-center section">
      <h1 className="headline">{t("errors.notFoundTitle")}</h1>
      <p className="error-text">{t("errors.notFoundDesc")}</p>
      <div className="btn-wrapper">
        <Button asChild>
          <Link href="/">{t("errors.notFoundCta")}</Link>
        </Button>
      </div>
    </div>
  );
}
