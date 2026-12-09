"use client";

import { useI18n } from "@/lib/i18n";

const LINES = [
  "skeleton--w-92",
  "skeleton--w-100",
  "skeleton--w-86",
  "skeleton--w-98",
  "skeleton--w-74",
];

export default function OpinionLoading() {
  const { t } = useI18n();

  return (
    <div className="site-shell article-shell" aria-busy="true">
      <span className="sr-only" role="status" aria-live="polite">
        {t("article.loading")}
      </span>
      <div className="skeleton-layout" aria-hidden="true">
        <div className="skeleton-toc">
          <span className="skeleton skeleton--eyebrow" />
          {LINES.map((width) => (
            <span key={width} className={`skeleton skeleton--line ${width}`} />
          ))}
        </div>
        <div className="skeleton-layout__main">
          <span className="skeleton skeleton--title" />
          <span className="skeleton skeleton--meta" />
          <span className="skeleton skeleton--lead" />
          <div className="skeleton-stack">
            {LINES.map((width) => (
              <span key={width} className={`skeleton skeleton--line ${width}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
