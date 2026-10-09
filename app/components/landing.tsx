"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    n: "01",
    title: "Registra tu auto",
    body: "Marca, modelo, año y kilometraje. En menos de un minuto.",
  },
  {
    n: "02",
    title: "Lleva el historial",
    body: "Servicios, combustible y documentos en un solo lugar.",
  },
  {
    n: "03",
    title: "Anticípate",
    body: "Recordatorios y plan de mantenimiento según tu uso real.",
  },
];

const PILLARS = [
  {
    title: "Salud del vehículo",
    body: "Un score claro para saber si vas al día o te atrasaste.",
  },
  {
    title: "Historial confiable",
    body: "Cada servicio queda registrado con costo, km y evidencia.",
  },
  {
    title: "Menos olvidos",
    body: "Alertas de seguro, verificación y mantenimientos clave.",
  },
];

const MARQUEE = [
  "Salud del auto",
  "Historial de servicios",
  "Plan de mantenimiento",
  "Combustible",
  "Documentos",
  "Recordatorios",
  "Multi-vehículo",
  "Reportes PRO",
];

const STATS = [
  { value: 50, prefix: "+", suffix: "", label: "Servicios registrados" },
  { value: 20, prefix: "+", suffix: "", label: "Autos bajo control" },
  { value: 80, prefix: "+", suffix: "", label: "Usuarios que regresan" },
  { value: 2, prefix: "", suffix: " min", label: "Para configurar el primero" },
];

function useCountUp(target: number, active: boolean, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, target, duration]);

  return value;
}

function StatItem({
  value,
  prefix = "",
  suffix,
  label,
  active,
}: {
  value: number;
  prefix?: string;
  suffix: string;
  label: string;
  active: boolean;
}) {
  const n = useCountUp(value, active);
  return (
    <div className="space-y-2 text-center sm:text-left">
      <p className="text-3xl font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-white sm:text-4xl">
        {prefix}
        {n}
        {suffix}
      </p>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
    </div>
  );
}

export default function Landing() {
  const [ready, setReady] = useState(false);
  const [statsActive, setStatsActive] = useState(false);
  const statsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    if (typeof window === "undefined") return () => cancelAnimationFrame(frame);
    const hash = window.location.hash;
    if (hash) {
      const el = document.querySelector(hash);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 80);
    }
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const node = statsRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative bg-zinc-50 text-zinc-900 transition-colors duration-500 dark:bg-[#070707] dark:text-zinc-100 selection:bg-orange-500/30">
      {/* —— Hero —— */}
      <section className="relative min-h-[100svh] overflow-hidden bg-zinc-50 dark:bg-[#070707]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(249,115,22,0.18),transparent_45%)] dark:bg-[radial-gradient(ellipse_at_20%_0%,rgba(249,115,22,0.22),transparent_50%)]" />
          <div className="absolute inset-0 opacity-[0.35] dark:opacity-[0.2] [background-image:linear-gradient(to_right,rgba(24,24,27,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(24,24,27,0.06)_1px,transparent_1px)] dark:[background-image:linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        </div>

        <div
          className={`relative z-10 mx-auto grid min-h-[100svh] max-w-6xl items-center gap-10 px-6 pb-20 pt-28 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-24 lg:pt-32 transition-all duration-1000 ${
            ready ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          <div className="order-2 lg:order-1">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-orange-500/10 px-3.5 py-1.5 text-xs font-medium text-orange-700 dark:text-orange-300">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-orange-500" />
              </span>
              Ahora en México · Empieza gratis
            </div>
            <p className="font-semibold tracking-[-0.04em] text-zinc-900 dark:text-white text-[clamp(3rem,9vw,6.5rem)] leading-[0.9]">
              Fiate
            </p>
            <h1 className="mt-6 max-w-xl text-[clamp(1.35rem,3vw,2.1rem)] font-medium leading-[1.2] tracking-tight text-zinc-800 dark:text-white/95">
              El cuidado de tu auto, elevado a experiencia.
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-zinc-500 dark:text-zinc-400 sm:text-base">
              Mantenimiento, kilometraje y documentos en una interfaz pensada
              para verse y sentirse impecable.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full bg-orange-500 px-8 text-sm font-semibold text-white transition hover:bg-orange-400"
              >
                <span className="relative z-10">Empezar gratis</span>
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition duration-700 group-hover:translate-x-full" />
              </Link>
              <Link
                href="/servicios"
                className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-300 bg-white/70 px-8 text-sm font-semibold text-zinc-800 backdrop-blur-md transition hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                Ver servicios
              </Link>
            </div>
          </div>

          <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
            <div
              className={`relative w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[400px] transition-all duration-1000 delay-150 ${
                ready ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
            >
              <div className="absolute -inset-8 rounded-full bg-orange-500/20 blur-3xl dark:bg-orange-500/25" />
              <div className="absolute bottom-2 left-1/2 h-6 w-3/4 -translate-x-1/2 rounded-[100%] bg-black/25 blur-xl dark:bg-black/50" />
              <Image
                src="/march.png"
                alt="Auto Fiate"
                width={800}
                height={500}
                priority
                className="relative z-10 h-auto w-full object-contain drop-shadow-[0_30px_50px_rgba(0,0,0,0.35)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* —— Marquee —— */}
      <section className="overflow-hidden border-y border-zinc-200/80 bg-white/70 py-5 dark:border-white/[0.06] dark:bg-zinc-950/50">
        <div className="flex w-max fiate-marquee">
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="mx-6 flex items-center gap-6 text-sm font-medium text-zinc-400 dark:text-zinc-500"
            >
              {item}
              <span className="h-1 w-1 rounded-full bg-orange-500/70" />
            </span>
          ))}
        </div>
      </section>

      {/* —— Stats —— */}
      <section
        ref={statsRef}
        className="border-b border-zinc-200/80 px-6 py-16 dark:border-white/[0.06] sm:px-8 lg:py-20"
      >
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {STATS.map((stat) => (
            <StatItem
              key={stat.label}
              value={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              label={stat.label}
              active={statsActive}
            />
          ))}
        </div>
      </section>

      {/* —— Product —— */}
      <section
        id="features"
        className="relative px-6 py-28 dark:border-white/[0.06] sm:px-8 lg:py-36"
      >
        <div id="security" className="sr-only" />
        <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-24">
          <div className="space-y-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-600 dark:text-orange-500">
              Producto
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
              Precisión en cada detalle de tu garaje digital.
            </h2>
            <p className="max-w-md text-base leading-relaxed text-zinc-500 dark:text-zinc-400">
              Salud, servicios y alertas en una sola vista. Diseñado para que
              abrir Fiate se sienta tan limpio como un tablero nuevo.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600 transition hover:text-orange-500 dark:text-orange-400"
            >
              Probar ahora
              <span aria-hidden>→</span>
            </Link>
          </div>

          <div className="relative mx-auto w-full max-w-[420px]">
            <div className="absolute -inset-12 rounded-full bg-orange-500/15 blur-[80px] dark:bg-orange-500/20" />
            <div className="relative overflow-hidden rounded-[32px] border border-zinc-200/90 bg-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.25)] dark:border-white/10 dark:bg-zinc-950 dark:shadow-[0_50px_100px_-20px_rgba(0,0,0,0.7)]">
              <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-5 dark:border-white/5">
                <div>
                  <p className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
                    Fiate
                  </p>
                  <p className="text-xs text-zinc-400">Tu auto, en orden.</p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white ring-2 ring-orange-500/20">
                  F
                </span>
              </div>
              <div className="relative mx-5 mt-5 aspect-[16/10] overflow-hidden rounded-2xl bg-zinc-100 dark:bg-black">
                <Image
                  src="/march.png"
                  alt="Vista del vehículo"
                  fill
                  sizes="400px"
                  className="object-contain p-4"
                />
              </div>
              <div className="space-y-4 p-6">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="font-semibold text-zinc-900 dark:text-white">
                      Toyota Corolla
                    </p>
                    <p className="text-xs text-zinc-400">2015 · 100,000 km</p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    100 · Excelente
                  </p>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {["Registrar", "Combustible", "Recordar"].map((label) => (
                    <div
                      key={label}
                      className="rounded-2xl bg-zinc-50 py-3.5 text-center text-[11px] font-medium text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400"
                    >
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* —— Pillars —— */}
      <section className="border-t border-zinc-200/80 bg-white px-6 py-28 dark:border-white/[0.06] dark:bg-[#0c0c0c] sm:px-8 lg:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-600 dark:text-orange-500">
              Por qué Fiate
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              Control silencioso. Resultados visibles.
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400">
              Menos ruido visual. Más claridad sobre el estado real de tu auto.
            </p>
          </div>
          <div className="mt-16 grid gap-12 sm:grid-cols-3 sm:gap-10">
            {PILLARS.map((item) => (
              <div
                key={item.title}
                className="group space-y-4 border-t border-zinc-200 pt-7 transition dark:border-white/10"
              >
                <div className="h-px w-10 bg-orange-500 transition-all duration-500 group-hover:w-16" />
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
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

      {/* —— How it works —— */}
      <section className="border-t border-zinc-200/80 px-6 py-28 dark:border-white/[0.06] sm:px-8 lg:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-600 dark:text-orange-500">
              Cómo funciona
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              Tres pasos. Cero fricción.
            </h2>
          </div>
          <ol className="mt-16 grid gap-10 sm:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.n} className="space-y-4">
                <span className="font-mono text-xs font-medium tracking-[0.2em] text-orange-600 dark:text-orange-500">
                  {step.n}
                </span>
                <h3 className="text-xl font-semibold text-zinc-900 dark:text-white">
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

      {/* —— Social proof —— */}
      <section className="border-t border-zinc-200/80 bg-zinc-900 px-6 py-24 text-white dark:border-white/[0.06] dark:bg-[#0a0a0a] sm:px-8 lg:py-28">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-400">
            Voces
          </p>
          <blockquote className="mt-8 text-2xl font-medium leading-snug tracking-tight text-white sm:text-3xl lg:text-4xl lg:leading-[1.2]">
            “Antes anotaba todo en el celular. Con Fiate sé cuándo toca servicio
            y cuánto he invertido — sin adivinar.”
          </blockquote>
          <div className="mt-10 flex flex-col items-center gap-1">
            <p className="text-sm font-semibold text-white">Andrea R.</p>
            <p className="text-sm text-zinc-400">Dueña de Toyota Corolla · CDMX</p>
          </div>
        </div>
      </section>

      {/* —— Final CTA —— */}
      <section className="relative overflow-hidden border-t border-zinc-200/80 px-6 py-32 dark:border-white/[0.06] sm:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.12),transparent_55%)]" />
        <div className="relative z-10 mx-auto max-w-2xl space-y-7 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-600 dark:text-orange-500">
            Early access abierto
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-5xl sm:leading-[1.1]">
            Tu próximo servicio, bajo control.
          </h2>
          <p className="mx-auto max-w-md text-zinc-500 dark:text-zinc-400">
            Crea tu cuenta y registra tu primer vehículo en minutos.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-9 text-sm font-semibold text-white transition hover:bg-orange-400 active:scale-[0.98]"
            >
              Crear cuenta
            </Link>
            <Link
              href="/servicios"
              className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-300 px-8 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-white/15 dark:text-white dark:hover:bg-white/5"
            >
              Explorar servicios
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
