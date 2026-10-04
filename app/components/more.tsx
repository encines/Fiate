"use client";

import Link from "next/link";

const menuItems = [
  {
    href: "/mycar",
    title: "Mi auto",
    subtitle: "Datos, foto y ficha técnica",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
        <circle cx="7" cy="17" r="2" />
        <circle cx="17" cy="17" r="2" />
      </svg>
    ),
  },
  {
    href: "/documents",
    title: "Documentos",
    subtitle: "Seguro, verificación y más",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    ),
  },
  {
    href: "/fuel",
    title: "Combustible",
    subtitle: "Registra cargas y consumo",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 22h14" />
        <path d="M4 9h9" />
        <path d="M14 22V9" />
        <path d="M13 2h2a2 2 0 0 1 2 2v5" />
        <path d="M13 2v7" />
        <path d="M15 13h3.5a2.5 2.5 0 0 1 0 5H17" />
      </svg>
    ),
  },
  {
    href: "/settings",
    title: "Configuración",
    subtitle: "Cuenta, tema y preferencias",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    href: "/pricing",
    title: "Asistente Fiate",
    subtitle: "Planes inteligentes y reportes",
    badge: "PRO",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      </svg>
    ),
  },
];

export default function MoreMenu({
  userPlan = "STANDARD",
  userEmail,
}: {
  userPlan?: string;
  userEmail?: string;
}) {
  const isPro = userPlan === "PRO";

  return (
    <div className="mobile-shell space-y-4 text-zinc-100 lg:mx-auto lg:max-w-[1320px] lg:p-8 lg:text-zinc-900 dark:lg:text-zinc-100">
      <div className="flex items-start justify-between pt-1 lg:hidden">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Más</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {userEmail || "Tu cuenta Fiate"}
          </p>
        </div>
        <Link
          href="/settings"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-600 text-white shadow-lg shadow-sky-600/20"
          aria-label="Configuración"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </Link>
      </div>

      <div className="hidden lg:block mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Más</h1>
        <p className="mt-1 text-zinc-500">Accesos rápidos y configuración</p>
      </div>

      <div className="app-card lg:glass-panel overflow-hidden p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white lg:text-zinc-900 dark:lg:text-white">
              En este dispositivo
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">Sesión activa</p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
              isPro
                ? "bg-orange-500/15 text-orange-400"
                : "bg-zinc-800 text-zinc-400"
            }`}
          >
            {isPro ? "PRO" : "Estándar"}
          </span>
        </div>
      </div>

      <div className="app-card lg:glass-panel overflow-hidden">
        {menuItems.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-4 px-4 py-4 transition-colors hover:bg-zinc-800/60 lg:hover:bg-zinc-50 dark:lg:hover:bg-zinc-800/40 ${
              index > 0 ? "border-t border-zinc-800/80 lg:border-zinc-200 dark:lg:border-zinc-800" : ""
            }`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-orange-500/30 text-orange-500">
              {item.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-white lg:text-zinc-900 dark:lg:text-white">
                  {item.title}
                </p>
                {item.badge && (
                  <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-zinc-500">{item.subtitle}</p>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="shrink-0 text-zinc-600"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </Link>
        ))}
      </div>

      {!isPro && (
        <Link
          href="/pricing"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-orange-500/20 bg-orange-950/40 px-4 py-3.5 text-sm font-bold text-orange-400 transition-colors hover:bg-orange-950/60"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 13v8" />
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
            <path d="m8 13 4-4 4 4" />
          </svg>
          Mejorar a PRO
        </Link>
      )}
    </div>
  );
}
