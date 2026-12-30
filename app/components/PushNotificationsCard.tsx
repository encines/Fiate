"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function PushNotificationsCard() {
  const [mounted, setMounted] = useState(false);
  const [supported, setSupported] = useState(false);
  const [needsIosInstall, setNeedsIosInstall] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);

    const ua = window.navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

    if (isIos && !isStandalone) {
      setNeedsIosInstall(true);
      return;
    }

    if ("Notification" in window && "serviceWorker" in navigator) {
      setSupported(true);
      setPermission(Notification.permission);
    }
  }, []);

  if (!mounted) return null;

  const handleEnable = async () => {
    if (!supported) return;
    setLoading(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result !== "granted") {
        toast.error("Permiso de notificaciones denegado.");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

      if (vapidKey && "pushManager" in registration) {
        const existing = await registration.pushManager.getSubscription();
        if (!existing) {
          await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidKey),
          });
        }
      }

      await registration.showNotification("Fiate — Alertas activadas", {
        body: "Te avisaremos cuando tengas mantenimientos o trámites próximos.",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        data: { url: "/reminders" },
      });

      toast.success("Notificaciones activadas en este dispositivo.");
    } catch {
      toast.error("No se pudieron activar las notificaciones.");
    } finally {
      setLoading(false);
    }
  };

  if (needsIosInstall) {
    return (
      <div className="glass-panel flex items-center justify-between gap-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/50 p-4">
        <div className="text-xs text-zinc-600 dark:text-zinc-400">
          <p className="font-semibold text-zinc-900 dark:text-white">
            Notificaciones en iPhone
          </p>
          <p className="mt-0.5">
            Agrega Fiate a tu pantalla de inicio (Compartir → Agregar a inicio)
            para activar alertas push en iOS.
          </p>
        </div>
      </div>
    );
  }

  if (!supported) return null;

  return (
    <div className="glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/50 p-4">
      <div className="text-xs text-zinc-600 dark:text-zinc-400">
        <p className="font-semibold text-zinc-900 dark:text-white">
          Notificaciones en este dispositivo
        </p>
        <p className="mt-0.5">
          {permission === "granted"
            ? "Activadas. Recibirás avisos de tus recordatorios."
            : permission === "denied"
              ? "Bloqueadas. Actívalas desde Ajustes de tu dispositivo."
              : "Activa las notificaciones push para no olvidar tus trámites."}
        </p>
      </div>

      {permission === "default" && (
        <button
          type="button"
          onClick={handleEnable}
          disabled={loading}
          className="shrink-0 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-orange-500/20 hover:bg-orange-400 active:scale-95 transition-all disabled:opacity-60"
        >
          {loading ? "Activando..." : "Activar alertas"}
        </button>
      )}

      {permission === "granted" && (
        <span className="shrink-0 self-start sm:self-center rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-500">
          Activas
        </span>
      )}
    </div>
  );
}
