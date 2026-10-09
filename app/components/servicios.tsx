import Link from "next/link";

const SERVICES = [
  {
    id: "salud",
    title: "Salud del vehículo",
    body: "Un score claro del estado de tu auto según tu plan de mantenimiento y kilometraje real.",
    points: [
      "Indicador de salud en tiempo real",
      "Vista rápida del auto activo",
      "Accesos a registrar, combustible y recordatorios",
    ],
  },
  {
    id: "auto",
    title: "Mi auto",
    body: "La ficha completa de tu vehículo: datos, foto, placas y kilometraje siempre actualizado.",
    points: [
      "Perfil del vehículo",
      "Actualización de kilometraje",
      "Soporte para varios autos",
    ],
  },
  {
    id: "plan",
    title: "Plan de mantenimiento",
    body: "Tareas periódicas según uso. Marca lo hecho y anticipa lo que viene.",
    points: [
      "Frecuencias por km o tiempo",
      "Seguimiento de pendientes",
      "Plan asistido con IA en PRO",
    ],
  },
  {
    id: "historial",
    title: "Historial de servicios",
    body: "Cada mantenimiento queda registrado con fecha, costo, km y evidencia fotográfica.",
    points: [
      "Registro de servicios",
      "Análisis por categoría",
      "Filtros y detalle de cada visita",
    ],
  },
  {
    id: "alertas",
    title: "Recordatorios y alertas",
    body: "No vuelvas a olvidar seguros, verificación ni servicios clave.",
    points: [
      "Recordatorios personalizados",
      "Alertas de vencimiento",
      "Prioridad visual de lo urgente",
    ],
  },
  {
    id: "documentos",
    title: "Documentos",
    body: "Seguro, facturas y papeles del auto guardados y listos cuando los necesites.",
    points: [
      "Almacenamiento seguro",
      "Organización por vehículo",
      "Acceso desde cualquier dispositivo",
    ],
  },
  {
    id: "combustible",
    title: "Combustible",
    body: "Registra cargas, sigue el gasto y entiende tu consumo real.",
    points: [
      "Bitácora de cargas",
      "Costo y litros",
      "Historial por vehículo",
    ],
  },
  {
    id: "pro",
    title: "Fiate PRO",
    body: "Capacidades avanzadas cuando tu garaje o tu historial lo piden.",
    points: [
      "Vehículos ilimitados",
      "IA de mantenimiento",
      "Reportes PDF exportables",
    ],
  },
];

export default function ServiciosPage() {
  return (
    <div className="bg-zinc-50 text-zinc-900 transition-colors dark:bg-[#070707] dark:text-zinc-100">
      <section className="relative overflow-hidden border-b border-zinc-200/80 dark:border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(249,115,22,0.16),transparent_45%)]" />
        <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-36 sm:px-8 lg:pb-24 lg:pt-40">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-600 dark:text-orange-500">
            Servicios
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            Todo lo que Fiate hace por tu auto.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-500 dark:text-zinc-400 sm:text-lg">
            Una plataforma completa para cuidar, registrar y anticipar el
            mantenimiento de tu vehículo — sin hojas de cálculo ni olvidos.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-8 text-sm font-semibold text-white transition hover:bg-orange-400"
            >
              Empezar gratis
            </Link>
            <Link
              href="/#features"
              className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-300 bg-white/70 px-8 text-sm font-semibold text-zinc-800 transition hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
            >
              Ver producto
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {SERVICES.map((service, index) => (
            <article
              key={service.id}
              id={service.id}
              className="flex flex-col rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-sm transition hover:border-orange-300/60 hover:shadow-md dark:border-white/10 dark:bg-zinc-950 dark:hover:border-orange-500/30 sm:p-7"
            >
              <span className="font-mono text-xs tracking-[0.2em] text-orange-600 dark:text-orange-500">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="mt-4 text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                {service.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                {service.body}
              </p>
              <ul className="mt-6 space-y-2.5 border-t border-zinc-100 pt-5 dark:border-white/5">
                {service.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-zinc-200/80 px-6 py-24 dark:border-white/[0.06] sm:px-8">
        <div className="relative mx-auto max-w-3xl overflow-hidden text-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.12),transparent_55%)]" />
          <div className="relative space-y-6">
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              Empieza a organizar tu auto hoy.
            </h2>
            <p className="mx-auto max-w-md text-zinc-500 dark:text-zinc-400">
              Crea tu cuenta gratis y registra tu primer vehículo en minutos.
            </p>
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-9 text-sm font-semibold text-white transition hover:bg-orange-400"
            >
              Crear cuenta
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
