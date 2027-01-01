"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import BottomNav from "./BottomNav";
import PullToRefresh from "./PullToRefresh";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Inicio",
  "/mycar": "Mi auto",
  "/plan": "Plan de Mantenimiento",
  "/services": "Historial de Servicios",
  "/reminders": "Recordatorios",
  "/documents": "Documentos",
  "/fuel": "Combustible",
  "/assistant": "Asistente Fiate",
  "/settings": "Configuración",
  "/pricing": "Mejorar Plan",
  "/more": "Más",
};

const SiderBar = dynamic(() => import("./sidebar"), { ssr: false });

import { SimplifiedCar, CatalogCar } from "../../lib/types";

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  cars: SimplifiedCar[];
  activeCarId: string | null | undefined;
  catalogCars: CatalogCar[];
  userEmail: string;
  userPlan?: string;
}

export default function ResponsiveLayout({
  children,
  cars,
  activeCarId,
  catalogCars,
  userEmail,
  userPlan,
}: ResponsiveLayoutProps) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const sectionTitle =
    Object.entries(PAGE_TITLES).find(([prefix]) =>
      pathname.startsWith(prefix),
    )?.[1] ?? "Panel";

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <div className="flex min-h-dvh bg-black lg:bg-slate-50 dark:lg:bg-zinc-950 text-zinc-100 lg:text-zinc-900 dark:lg:text-zinc-100 transition-colors">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar — desktop only (no se descarga ni monta el bundle en iPhone/móvil) */}
      <div
        className={`
        no-print fixed inset-y-0 left-0 z-[100] w-64 h-[100dvh] transform transition-transform duration-300 ease-in-out
        hidden lg:block lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
      >
        {isDesktop && (
          <SiderBar
            cars={cars}
            activeCarId={activeCarId}
            catalogCars={catalogCars}
            onClose={() => setIsSidebarOpen(false)}
          />
        )}
      </div>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Desktop header only — sin logo duplicado, con título dinámico de sección */}
        <header className="no-print sticky top-0 z-30 hidden lg:block border-b border-zinc-200 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 px-6 py-3.5 transition-colors">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-white">
              {sectionTitle}
            </h2>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-zinc-400">{userEmail}</span>
                {userPlan && (
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      userPlan === "PRO"
                        ? "bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400"
                        : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    {userPlan}
                  </span>
                )}
              </div>
              <div className="h-8 w-8 rounded-full bg-orange-500 flex items-center justify-center text-xs font-bold text-white ring-2 ring-zinc-200 dark:ring-zinc-800 transition-colors">
                {userEmail[0]?.toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <PullToRefresh scrollRef={mainRef} />

        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto p-0 lg:p-8 custom-scrollbar [will-change:transform] transform-gpu pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-8"
        >
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
