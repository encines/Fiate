"use client";

import { useEffect, useState } from "react";

const DISMISS_KEY = "fiate_ios_install_dismissed";

export default function PwaManager() {
  const [showIosBanner, setShowIosBanner] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Ignorar errores silenciosamente en entornos sin HTTPS/SW
        });
    }

    const ua = window.navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    const dismissed = localStorage.getItem(DISMISS_KEY) === "1";

    if (isIos && !isStandalone && !dismissed) {
      setShowIosBanner(true);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setShowIosBanner(false);
  };

  if (!showIosBanner) return null;

  return (
    <div
      className="no-print fixed inset-x-0 z-[60] px-4 lg:hidden"
      style={{
        bottom: "calc(5.75rem + env(safe-area-inset-bottom))",
      }}
    >
      <div className="mx-auto flex max-w-lg items-start gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/95 p-3.5 text-zinc-100 shadow-2xl shadow-black/70 backdrop-blur-xl">
        <img
          src="/icons/apple-touch-icon.png"
          alt="Fiate"
          className="h-10 w-10 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1 text-xs leading-relaxed">
          <p className="font-semibold text-white">Instala Fiate en tu iPhone</p>
          <p className="mt-0.5 text-zinc-400">
            Toca el ícono de{" "}
            <span className="inline-flex items-center font-semibold text-orange-400">
              Compartir
            </span>{" "}
            y elige <span className="font-semibold text-zinc-200">«Agregar a inicio»</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Cerrar aviso de instalación"
          className="shrink-0 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
