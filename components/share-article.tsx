"use client";

import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { useCopyToClipboard } from "@/lib/hooks/useCopyToClipboard";

interface Props {
  /** URL canónica absoluta del artículo. */
  url: string;
  title: string;
  text?: string | undefined;
}

/**
 * Comparte el artículo con Web Share API (nivel 2: title/text/url) y cae a
 * copiar el enlace canónico al portapapeles cuando no hay soporte o falla.
 * El resultado se anuncia en una región `role="status"` con `aria-live`.
 */
export function ShareArticle({ url, title, text }: Props) {
  const { t } = useI18n();
  const { status, copy } = useCopyToClipboard();

  const share = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: text ?? title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Otro fallo (permisos, contexto no seguro): seguimos con el portapapeles.
      }
    }

    await copy(url);
  };

  const message =
    status === "copied"
      ? t("article.linkCopied")
      : status === "error"
        ? t("article.linkCopyError")
        : "";

  return (
    <div className="share-article">
      <Button
        type="button"
        variant="outline"
        size="default"
        className="share-article__button"
        onClick={share}
      >
        <Share2 className="icn-sm" aria-hidden="true" />
        <span>{t("article.share")}</span>
      </Button>
      <span
        className={cn("share-toast", status !== "idle" && "share-toast--visible")}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {message}
      </span>
    </div>
  );
}
