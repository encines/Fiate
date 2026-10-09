"use client";

import Link from "next/link";

export default function PricingPanel() {
  const standardFeatures = [
    "1 vehículo",
    "Historial de servicios",
    "Recordatorios ilimitados",
    "Seguimiento de combustible",
  ];

  const proFeatures = [
    "Vehículos ilimitados",
    "IA de mantenimiento",
    "Reportes PDF",
    "Más capacidad de documentos",
    "Soporte prioritario",
  ];

  return (
    <section className="relative z-10 border-t border-white/5 bg-[#0a0a0a] px-6 py-24 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-500">
            Precios
          </p>
          <h2
            id="elige-tu-plan"
            className="text-3xl font-semibold tracking-tight text-white sm:text-4xl"
          >
            Simple. Sin letra chica.
          </h2>
          <p className="text-zinc-400">
            Empieza gratis. Escala a PRO cuando necesites más potencia.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 md:gap-8">
          <div className="flex flex-col rounded-3xl border border-white/10 bg-zinc-950/80 p-8">
            <div className="mb-8 space-y-2">
              <h3 className="text-lg font-semibold text-white">Estándar</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-semibold text-white">$0</span>
                <span className="text-sm text-zinc-500">/ siempre</span>
              </div>
            </div>

            <ul className="mb-10 flex-1 space-y-3">
              {standardFeatures.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-3 text-sm text-zinc-400"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-600" />
                  {feature}
                </li>
              ))}
            </ul>

            <Link
              href="/register"
              className="w-full rounded-xl border border-white/10 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-white/5"
            >
              Empezar gratis
            </Link>
          </div>

          <div className="relative flex flex-col overflow-hidden rounded-3xl border border-orange-500/40 bg-zinc-950 p-8">
            <div className="absolute right-0 top-0 rounded-bl-2xl bg-orange-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Popular
            </div>

            <div className="mb-8 space-y-2">
              <h3 className="text-lg font-semibold text-white">Fiate PRO</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-semibold text-white">$99</span>
                <span className="text-sm text-zinc-500">MXN / año</span>
              </div>
            </div>

            <ul className="mb-10 flex-1 space-y-3">
              {proFeatures.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-3 text-sm text-zinc-300"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                  {feature}
                </li>
              ))}
            </ul>

            <Link
              href="/pricing"
              className="w-full rounded-xl bg-orange-500 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-orange-400 active:scale-[0.98]"
            >
              Ir a PRO
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
