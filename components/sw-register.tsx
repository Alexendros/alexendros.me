"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

const UPDATE_CHECK_INTERVAL_MS = 60_000;

export function SwRegister() {
  const { t } = useI18n();
  const [updateReady, setUpdateReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const reloadingRef = useRef(false);
  const lastCheckRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
      return;
    }
    if (!("serviceWorker" in navigator)) return;

    let disposed = false;

    const showUpdate = (worker: ServiceWorker | null) => {
      // La primera instalación no necesita aviso: no había controlador previo.
      if (disposed || !worker || !navigator.serviceWorker.controller) return;
      setWaiting(worker);
      setDismissed(false);
      setUpdateReady(true);
    };

    const trackInstall = (registration: ServiceWorkerRegistration) => {
      const worker = registration.installing;
      if (!worker) return;

      worker.addEventListener("statechange", () => {
        if (worker.state === "installed") {
          showUpdate(registration.waiting ?? worker);
        }
      });
    };

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });
        if (disposed) return;

        registrationRef.current = registration;
        if (registration.waiting) showUpdate(registration.waiting);

        registration.addEventListener("updatefound", () => trackInstall(registration));
        if (registration.installing) trackInstall(registration);
      } catch (err) {
        // SW opcional — no bloquear UX.
        console.warn("[SW] registration failed:", err);
      }
    };

    void register();

    const checkForUpdate = () => {
      const registration = registrationRef.current;
      if (!registration || document.visibilityState !== "visible") return;

      const now = Date.now();
      if (now - lastCheckRef.current < UPDATE_CHECK_INTERVAL_MS) return;
      lastCheckRef.current = now;

      registration.update().catch(() => {
        // Sin red: el aviso de actualización llegará en la próxima visita.
      });
    };

    document.addEventListener("visibilitychange", checkForUpdate);
    window.addEventListener("online", checkForUpdate);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", checkForUpdate);
      window.removeEventListener("online", checkForUpdate);
    };
  }, []);

  const applyUpdate = useCallback(() => {
    if (reloadingRef.current) return;

    const worker = waiting ?? registrationRef.current?.waiting;
    if (!worker) {
      reloadingRef.current = true;
      window.location.reload();
      return;
    }

    reloadingRef.current = true;

    // Una sola recarga: controllerchange se dispara al activar el nuevo SW.
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      () => {
        window.location.reload();
      },
      { once: true },
    );

    worker.postMessage({ type: "SKIP_WAITING" });

    // Red de seguridad si el navegador no emite controllerchange.
    window.setTimeout(() => {
      if (reloadingRef.current) window.location.reload();
    }, 4000);
  }, [waiting]);

  if (!updateReady || dismissed) return null;

  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="sw-toast ds-toast">
      <p className="sw-toast__text">{t("pwa.updateReady")}</p>
      <div className="sw-toast__actions">
        <button
          type="button"
          onClick={applyUpdate}
          className="sw-toast__btn sw-toast__btn--primary ds-button ds-button--sm"
        >
          {t("pwa.updateApply")}
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="sw-toast__btn sw-toast__btn--secondary ds-button ds-button--secondary ds-button--sm"
        >
          {t("pwa.updateDismiss")}
        </button>
      </div>
    </div>
  );
}
