"use client";

import { useCallback, useEffect, useState } from "react";
import { BookOpen, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

/** Clave persistente propia; el script de pre-pintado usa el mismo literal. */
export const READER_STORAGE_KEY = "ax-reader";

function applyReaderMode(enabled: boolean) {
  const root = document.documentElement;
  if (enabled) {
    root.setAttribute("data-reader", "on");
  } else {
    root.removeAttribute("data-reader");
  }

  try {
    localStorage.setItem(READER_STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Almacenamiento no disponible: el modo sigue funcionando en esta sesión.
  }
}

/**
 * Alterna el modo lectura inmersivo. La preferencia se persiste y se aplica
 * como atributo en `<html>`; un script inline en el artículo la restaura antes
 * del primer pintado para evitar parpadeos. Es reversible y accesible por teclado
 * (también con Escape).
 */
export function ReaderToggle() {
  const { t } = useI18n();
  const [active, setActive] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    let stored: boolean;
    try {
      stored = localStorage.getItem(READER_STORAGE_KEY) === "on";
    } catch {
      stored = root.getAttribute("data-reader") === "on";
    }
    if (stored) root.setAttribute("data-reader", "on");
    setActive(stored);

    // Al abandonar el artículo (navegación cliente al listado, a otra ruta),
    // el atributo global desaparece para no dejar la página sin nav/footer.
    return () => root.removeAttribute("data-reader");
  }, []);

  const toggle = useCallback((next: boolean) => {
    setActive(next);
    applyReaderMode(next);
  }, []);

  useEffect(() => {
    if (!active) return undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      // Un diálogo modal abierto (p. ej. búsqueda) gestiona su propio Escape:
      // cerrar el modal no debe desactivar también el modo lectura.
      if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
      toggle(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, toggle]);

  return (
    <Button
      type="button"
      variant="outline"
      size="default"
      className="reader-toggle"
      aria-pressed={active}
      onClick={() => toggle(!active)}
      title={t(active ? "article.readerModeOn" : "article.readerModeOff")}
    >
      {active ? (
        <Minimize2 className="icn-sm" aria-hidden="true" />
      ) : (
        <BookOpen className="icn-sm" aria-hidden="true" />
      )}
      <span>{t("article.readerMode")}</span>
    </Button>
  );
}
