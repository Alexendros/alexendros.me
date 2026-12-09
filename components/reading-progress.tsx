"use client";

import { useEffect, useRef } from "react";

interface Props {
  /** Id del contenedor cuyo recorrido define el progreso (normalmente el artículo). */
  targetId: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Barra de progreso real del artículo.
 *
 * Calcula, con rAF y sin animaciones CSS, cuánto del artículo se ha recorrido:
 * empieza cuando su cabecera alcanza el borde superior y termina cuando su
 * final llega al borde inferior del viewport. Es puramente decorativa
 * (`aria-hidden`) y vive en `position: fixed`, así que no altera el layout ni
 * provoca CLS. Respeta prefers-reduced-motion al no animar transiciones.
 */
export function ReadingProgress({ targetId }: Props) {
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;

    let raf = 0;

    const update = () => {
      raf = 0;
      const target = document.getElementById(targetId);
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const start = rect.top + window.scrollY;
      const end = start + target.offsetHeight - window.innerHeight;
      const span = end - start;
      const progress = span > 0 ? clamp((window.scrollY - start) / span, 0, 1) : 0;

      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      bar.dataset["progress"] = String(Math.round(progress * 100));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [targetId]);

  return (
    <div className="read-progress" aria-hidden="true">
      <span ref={barRef} className="read-progress__bar" data-progress="0" />
    </div>
  );
}
