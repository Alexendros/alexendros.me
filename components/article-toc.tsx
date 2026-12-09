"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { useCopyToClipboard } from "@/lib/hooks/useCopyToClipboard";
import { useScrollSpy } from "@/lib/hooks/useScrollSpy";
import type { ToCItem } from "@/lib/content/toc";

interface Props {
  items: ToCItem[];
}

function TocNav({
  items,
  activeId,
  copiedId,
  onNavigate,
  onCopy,
  label,
  copyLabel,
}: {
  items: ToCItem[];
  activeId: string;
  copiedId: string | null;
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>, id: string) => void;
  onCopy: (item: ToCItem) => void;
  label: string;
  copyLabel: string;
}) {
  return (
    <nav aria-label={label}>
      <ul className="toc-list">
        {items.map((item) => (
          <li key={item.id} className={cn("toc-item", `toc-level-${item.level}`)}>
            <a
              href={`#${item.id}`}
              className={cn("toc-link", activeId === item.id && "toc-link--active")}
              onClick={(e) => onNavigate(e, item.id)}
              aria-current={activeId === item.id ? "location" : undefined}
            >
              {item.text}
            </a>
            <button
              type="button"
              className="toc-copy"
              onClick={() => onCopy(item)}
              aria-label={`${copyLabel}: ${item.text}`}
              title={copyLabel}
              data-state={copiedId === item.id ? "copied" : undefined}
            >
              {copiedId === item.id ? (
                <Check className="icn-sm" aria-hidden="true" />
              ) : (
                <Link2 className="icn-sm" aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function ArticleToc({ items }: Props) {
  const { t } = useI18n();
  const activeHash = useScrollSpy(items.map((item) => item.id));
  const activeId = activeHash.startsWith("#") ? activeHash.slice(1) : "";
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { status: copyStatus, copy } = useCopyToClipboard();

  const handleClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
    window.history.replaceState(null, "", `#${id}`);
  }, []);

  const handleCopy = useCallback(
    async (item: ToCItem) => {
      const base = `${window.location.origin}${window.location.pathname}`;
      const copied = await copy(`${base}#${item.id}`);
      setCopiedId(copied ? item.id : null);
    },
    [copy],
  );

  useEffect(() => {
    if (copyStatus === "idle") setCopiedId(null);
  }, [copyStatus]);

  if (items.length === 0) return null;

  const copyLabel = t("article.copySectionLink");

  return (
    <>
      <details className="toc-mobile">
        <summary className="toc-mobile__summary">{t("article.tocTitle")}</summary>
        <TocNav
          items={items}
          activeId={activeId}
          copiedId={copiedId}
          onNavigate={handleClick}
          onCopy={handleCopy}
          label={t("article.tocTitle")}
          copyLabel={copyLabel}
        />
      </details>

      <aside className="toc" aria-label={t("article.tocTitle")}>
        <p className="toc-title">{t("article.tocTitle")}</p>
        <TocNav
          items={items}
          activeId={activeId}
          copiedId={copiedId}
          onNavigate={handleClick}
          onCopy={handleCopy}
          label={t("article.tocTitle")}
          copyLabel={copyLabel}
        />
      </aside>

      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {copyStatus === "copied"
          ? t("article.sectionLinkCopied")
          : copyStatus === "error"
            ? t("article.sectionLinkCopyError")
            : ""}
      </span>
    </>
  );
}
