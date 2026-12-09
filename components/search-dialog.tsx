"use client";

import { useEffect, useState, useCallback, useId, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, FileText, Command, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import type { SearchIndexItem } from "@/lib/schemas/search-index";

export function highlightMatches(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escapedQuery})`, "gi"));
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="bg-primary/20 text-foreground rounded-sm px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function getContentSnippet(content: string, query: string, maxLength = 150): string {
  if (!query.trim()) return content.slice(0, maxLength) + (content.length > maxLength ? "..." : "");
  const lower = content.toLowerCase();
  const idx = lower.indexOf(query.toLowerCase());
  if (idx === -1) return content.slice(0, maxLength) + (content.length > maxLength ? "..." : "");

  const start = Math.max(0, idx - 60);
  const end = Math.min(content.length, idx + query.length + 60);
  let snippet = content.slice(start, end);
  if (start > 0) snippet = "…" + snippet;
  if (end < content.length) snippet += "…";
  return snippet;
}

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchIndexItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [fetched, setFetched] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const openRef = useRef(open);
  const titleId = useId();
  const router = useRouter();
  const { t } = useI18n();

  openRef.current = open;

  useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        const active = document.activeElement;
        if (active instanceof HTMLElement && !dialog.contains(active)) {
          triggerRef.current = active;
        }
        dialog.showModal();
      }
      inputRef.current?.focus();
      wasOpenRef.current = true;
      return;
    }

    if (dialog.open) {
      dialog.close();
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger?.isConnected && trigger !== document.body && trigger !== document.documentElement) {
      trigger.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open || fetched) return;

    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    fetch("/search-index.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`search index HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data: SearchIndexItem[]) => {
        if (cancelled) return;
        setIndex(data);
        setLoadError(false);
        setFetched(true);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, fetched]);

  const results = useCallback(() => {
    if (!query.trim() || !index.length) return [];

    const q = query.toLowerCase().trim();
    const scored = index
      .map((item) => {
        let score = 0;
        const titleLower = item.title.toLowerCase();
        const descLower = item.description.toLowerCase();
        const tagLower = item.tags.join(" ").toLowerCase();
        const contentLower = item.content.toLowerCase();

        if (titleLower.includes(q)) score += 100;
        if (titleLower.startsWith(q)) score += 50;
        if (tagLower.includes(q)) score += 30;
        if (descLower.includes(q)) score += 20;
        if (contentLower.includes(q)) score += 10;

        return { item, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored;
  }, [query, index]);

  const handleSelect = (slug: string, type: string) => {
    onOpenChange(false);
    router.push(`/${type}/${slug}`);
  };

  const scored = results();
  const opinionResults = scored.filter((r) => r.item.type === "opinion");
  const selectedIndex =
    opinionResults.length === 0 ? -1 : Math.min(activeIndex, opinionResults.length - 1);

  const activeResultId =
    selectedIndex >= 0
      ? `${titleId}-result-${opinionResults[selectedIndex]?.item.slug}`
      : undefined;

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (opinionResults.length === 0) return;
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => {
        const count = opinionResults.length;
        return (Math.min(current, count - 1) + delta + count) % count;
      });
      return;
    }
    if (event.key === "Enter") {
      const selected = opinionResults[selectedIndex];
      if (!selected) return;
      event.preventDefault();
      handleSelect(selected.item.slug, selected.item.type);
    }
  };

  const onDialogKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Escape") onOpenChange(false);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={cn(
        "search-dialog search-dialog__content ds-dialog",
        "fixed top-[15vh] left-1/2 z-[var(--ax-z-modal)] m-0 w-full max-w-lg -translate-x-1/2 p-0",
        "border border-border bg-popover",
      )}
      onKeyDown={onDialogKeyDown}
      onClose={() => {
        if (openRef.current) onOpenChange(false);
      }}
    >
      <h2 id={titleId} className="sr-only">
        {t("search.trigger")}
      </h2>
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search.placeholder")}
          className="ds-input flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--ax-ring)]"
          aria-label={t("search.placeholder")}
          aria-activedescendant={activeResultId}
          onKeyDown={onInputKeyDown}
          disabled={loadError}
        />
        <kbd className="ds-kbd hidden sm:inline-flex items-center gap-0.5 [border-radius:var(--ax-radius-sm)] border border-border bg-muted px-1.5 py-0.5 text-xs text-muted-foreground font-mono">
          <Command className="size-3" aria-hidden="true" />K
        </kbd>
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="ds-button ds-button--ghost ds-button--icon inline-flex items-center justify-center [border-radius:var(--ax-radius-sm)] min-h-11 min-w-11 p-1 hover:bg-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--ax-ring)]"
            aria-label={t("search.clear")}
          >
            <X className="size-4 text-muted-foreground" />
          </button>
        )}
      </div>

      <div className="overflow-y-auto max-h-[60vh] p-2" aria-live="polite">
        {loading && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            {t("search.loading")}
          </p>
        )}

        {!loading && loadError && (
          <p role="alert" className="px-3 py-8 text-center text-sm text-muted-foreground">
            {t("search.loadError")}
          </p>
        )}

        {!loading && !loadError && query.trim() && scored.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            {t("search.noResults").replace("{query}", query)}
          </p>
        )}

        {!loading && !loadError && query.trim() && scored.length > 0 && (
          <p className="sr-only">
            {t("search.results")
              .replace("{count}", String(scored.length))
              .replace("{query}", query)}
          </p>
        )}

        {!loading && !loadError && !query.trim() && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            {t("search.shortcut")}
          </p>
        )}

        {opinionResults.length > 0 && (
          <div>
            <p className="px-3 py-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground">
              {t("search.sectionOpinion")}
            </p>
            {opinionResults.map(({ item }, index) => (
              <button
                key={`opinion-${item.slug}`}
                type="button"
                id={`${titleId}-result-${item.slug}`}
                data-result-slug={item.slug}
                data-active={index === selectedIndex ? "true" : undefined}
                tabIndex={-1}
                onClick={() => handleSelect(item.slug, item.type)}
                className={cn(
                  "flex w-full flex-col gap-1 [border-radius:var(--ax-radius-md)] px-3 py-2.5 text-left",
                  "transition-colors duration-100",
                  "hover:bg-muted focus-visible:bg-muted",
                  index === selectedIndex && "bg-muted",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--ax-ring)]",
                )}
              >
                <div className="flex items-center gap-2">
                  <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="font-medium text-foreground text-sm">
                    {highlightMatches(item.title, query)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {highlightMatches(getContentSnippet(item.content, query), query)}
                </p>
                {item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex text-[10px] font-mono text-muted-foreground/60"
                      >
                        #{highlightMatches(tag, query)}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
