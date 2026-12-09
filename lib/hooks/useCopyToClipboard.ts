"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyStatus = "idle" | "copied" | "error";

const DEFAULT_RESET_MS = 2400;

/**
 * Copia texto al portapapeles y expone un estado efímero (`copied`/`error`)
 * que se reinicia solo. El consumidor decide cómo anunciarlo (aria-live).
 */
export function useCopyToClipboard(resetMs = DEFAULT_RESET_MS) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      let next: CopyStatus = "copied";
      try {
        if (!navigator.clipboard?.writeText) throw new Error("clipboard-unavailable");
        await navigator.clipboard.writeText(text);
      } catch {
        next = "error";
      }

      setStatus(next);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus("idle"), resetMs);
      return next === "copied";
    },
    [resetMs],
  );

  return { status, copy };
}
