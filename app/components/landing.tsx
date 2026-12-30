import Image from "next/image";
import Link from "next/link";

const FEATURES = [
  {
    title: "Salud e historial",
    body: "Registra servicios con costo, kilometraje y fotos. Consulta el estado real de tu auto en segundos.",
  },
  {
    title: "Plan y recordatorios",
    body: "Lleva el calendario de mantenimiento del fabricante y recibe alertas antes de que venza un trámite.",
  },
  {
    title: "Combustible y papeles",
    body: "Mide tu rendimiento en km/L y guarda póliza, verificación y tarjeta de circulación siempre a la mano.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Registra tu auto",
    body: "Marca, modelo, año y kilometraje en menos de un minuto.",
  },
  {
    n: "02",
    title: "Lleva el control",
    body: "Servicios, cargas de gasolina y documentos en un solo lugar.",
  },
  {
    n: "03",
    title: "Anticípate",
    body: "Sabe exactamente qué mantenimiento toca y cuándo.",
  },
];

export default function Landing() {
  return (
    <div className="bg-white text-zinc-900 dark:bg-[#09090b] dark:text-zinc-100 selection:bg-orange-500/20">
      {/* Hero — diseñado para caber completo en 1 pantalla */}
      <section className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center px-6 pb-8 pt-[calc(5.25rem+env(safe-area-inset-top))] sm:px-8 sm:pb-10 sm:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-500">
            Fiate
          </p>
          <h1 className="mt-2.5 text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-5xl lg:text-6xl lg:leading-[1.04]">
            Tu auto, en orden.
          </h1>
          <p className="mx-auto mt-3.5 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 sm:text-base">
            Mantenimiento, kilometraje, combustible y documentos en una sola
            app, rápida y sin distracciones.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-3">
            <Link
              href="/register"
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-orange-500 px-7 text-sm font-semibold text-white transition hover:bg-orange-400 active:scale-[0.98] sm:w-auto"
            >
              Empezar gratis
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 w-full items-center justify-center rounded-full border border-zinc-200 px-7 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-900 sm:w-auto"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>

        {/* Vista previa compacta para que entre completa en el primer pantallazo */}
        <div className="mx-auto mt-8 w-full max-w-sm sm:mt-9">
          <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/60">
            <div className="relative h-36 overflow-hidden rounded-2xl bg-white dark:bg-zinc-950 sm:h-40">
              <Image
                src="/march.png"
                alt="Vista previa de vehículo en Fiate"
                fill
                priority
                sizes="(max-width: 640px) 100vw, 384px"
                className="object-contain p-4"
              />
            </div>

            <div className="mt-3 flex items-center justify-between px-1">
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Nissan March
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  2021 · 48,200 km
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                98% · Al día
              </span>
            </div>

            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800">
              <div className="h-full w-[98%] rounded-full bg-emerald-500" />
            </div>
          </div>
        </div>
      </section>

      {/* Lo esencial */}
      <section
        id="features"
        className="border-t border-zinc-200/70 px-6 py-20 dark:border-zinc-800/70 sm:px-8 sm:py-24"
      >
        <div id="security" className="sr-only" />
        <div className="mx-auto max-w-5xl">
          <div className="max-w-lg">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
              Todo lo que importa, nada que estorbe.
            </h2>
          </div>

          <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {FEATURES.map((item) => (
              <div key={item.title} className="space-y-2.5">
                <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="border-t border-zinc-200/70 px-6 py-20 dark:border-zinc-800/70 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Empieza en minutos.
          </h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {STEPS.map((step) => (
              <li key={step.n} className="space-y-2">
                <span className="font-mono text-xs font-medium text-orange-500">
                  {step.n}
                </span>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA final minimalista */}
      <section className="border-t border-zinc-200/70 px-6 py-20 dark:border-zinc-800/70 sm:px-8 sm:py-24">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              Lleva el control de tu auto hoy.
            </h2>
            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
              Gratis para tu primer vehículo. Funciona como app en tu iPhone.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center rounded-full bg-orange-500 px-7 text-sm font-semibold text-white transition hover:bg-orange-400 active:scale-[0.98]"
            >
              Crear cuenta
            </Link>
            <Link
              href="/servicios"
              className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-200 px-6 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Servicios
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
