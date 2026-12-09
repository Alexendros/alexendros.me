"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { LocaleLink } from "@/components/locale-link";
import { useI18n } from "@/lib/i18n";
import type { SearchIndexItem } from "@/lib/schemas/search-index";
import { contentSnippet, highlightMatches, loadSearchIndex, searchIndex } from "@/lib/search";

/**
 * Página `/search`: destino del `SearchAction` de JSON-LD.
 *
 * Lee el índice estático que ya usa el diálogo (Ctrl/⌘K), acepta `?q=` en la
 * URL y actualiza el parámetro mientras se escribe para que el enlace sea
 * compartible. No hay backend ni cookies: todo ocurre en el cliente.
 */
export function SearchPage() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchIndexItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) setQuery(initial);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    loadSearchIndex()
      .then((data) => {
        if (cancelled) return;
        setItems(data);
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
  }, [attempt]);

  const results = useMemo(() => searchIndex(items, query), [items, query]);
  const trimmed = query.trim();

  const onChange = (value: string) => {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  };

  return (
    <div className="site-shell article-shell">
      <header className="collection-header">
        <h1 className="headline">{t("search.pageTitle")}</h1>
        <p className="prose-lead collection-desc">{t("search.pageLead")}</p>
      </header>

      <form role="search" className="search-page__form" onSubmit={(e) => e.preventDefault()}>
        <label className="ds-vh" htmlFor="search-page-input">
          {t("search.placeholder")}
        </label>
        <div className="search-page__field">
          <Search className="icn-sm" aria-hidden="true" />
          <input
            id="search-page-input"
            type="search"
            value={query}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t("search.placeholder")}
            className="ds-input search-page__input"
            autoComplete="off"
            disabled={loadError}
          />
        </div>
      </form>

      <p className="ds-caption search-page__status" role="status" aria-live="polite">
        {loading
          ? t("search.loading")
          : loadError
            ? t("search.loadError")
            : trimmed
              ? t("search.results")
                  .replace("{count}", String(results.length))
                  .replace("{query}", trimmed)
              : t("search.shortcut")}
      </p>

      {loadError ? (
        <p>
          <button
            type="button"
            className="ds-button ds-button--outline ds-button--sm"
            onClick={() => setAttempt((value) => value + 1)}
          >
            {t("search.retry")}
          </button>
        </p>
      ) : null}

      {trimmed && !loading && !loadError && results.length === 0 ? (
        <p className="empty-state">{t("search.noResults").replace("{query}", trimmed)}</p>
      ) : null}

      {results.length > 0 ? (
        <section aria-labelledby="search-results-title" className="search-page__results">
          <h2 id="search-results-title" className="title">
            {t("search.sectionOpinion")}
          </h2>
          <ul role="list" className="search-page__list">
            {results.map(({ item }) => (
              <li key={item.slug} className="search-page__row">
                <LocaleLink href={`/opinion/${item.slug}`} className="search-page__title">
                  {highlightMatches(item.title, trimmed)}
                </LocaleLink>
                <p className="search-page__snippet">
                  {highlightMatches(contentSnippet(item.content, trimmed), trimmed)}
                </p>
                {item.tags.length > 0 ? (
                  <p className="search-page__tags ds-caption">
                    {item.tags.map((tag) => `#${tag}`).join(" · ")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
