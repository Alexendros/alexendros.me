"use client";

import { useI18n } from "@/lib/i18n";

const LINES = ["skeleton--w-100", "skeleton--w-88", "skeleton--w-96"];

export default function TagLoading() {
  const { t } = useI18n();

  return (
    <div className="site-shell article-shell" aria-busy="true">
      <span className="sr-only" role="status" aria-live="polite">
        {t("tags.loading")}
      </span>
      <div aria-hidden="true">
        <span className="skeleton skeleton--eyebrow" />
        <span className="skeleton skeleton--title" />
        <span className="skeleton skeleton--lead" />
        <div className="skeleton-stack skeleton-stack--rows">
          {LINES.map((width) => (
            <div key={width} className="skeleton-row">
              <span className="skeleton skeleton--line skeleton--w-8rem" />
              <span className={`skeleton skeleton--line ${width}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
