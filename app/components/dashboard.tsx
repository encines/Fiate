"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import AddVehicleModal from "./AddVehicleModal";
import VehiclePills from "./VehiclePills";
import ProfileAvatarLink from "./ProfileAvatarLink";
import { SimplifiedCar } from "../../lib/types";

const AddServiceModal = dynamic(() => import("./AddServiceModal"), {
  ssr: false,
});
const UpdateMileageModal = dynamic(() => import("./UpdateMileageModal"), {
  ssr: false,
});

export default function Dashboard({
  activeCar,
  cars = [],
  activeCarId = null,
  user,
}: {
  activeCar?: Record<string, any> | null;
  cars?: SimplifiedCar[];
  activeCarId?: string | null;
  user?: {
    name?: string | null;
    email?: string | null;
    avatarUrl?: string | null;
  } | null;
}) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const [spinning, setSpinning] = useState(false);

  const handleRefresh = () => {
    setSpinning(true);
    startRefresh(() => {
      router.refresh();
    });
    setTimeout(() => setSpinning(false), 700);
  };
  const serviceHistory = (activeCar?.history || [])
    .filter((s: any) => s.customName)
    .slice(0, 5);

  const calculateHealth = () => {
    if (!activeCar || !activeCar.tasks || activeCar.tasks.length === 0)
      return 100;
    const tasks = activeCar.tasks;
    const checks = activeCar.maintenanceChecks || [];
    const currentKm = activeCar.currentKm || 0;
    let totalExpectedChecks = 0;
    tasks.forEach((t: any) => {
      if (t.frequencyKm && t.frequencyKm > 0) {
        totalExpectedChecks += Math.floor(currentKm / t.frequencyKm);
      }
    });
    if (totalExpectedChecks === 0) return 100;
    return Math.max(
      0,
      Math.min(100, Math.round((checks.length / totalExpectedChecks) * 100)),
    );
  };

  const healthScore = useMemo(() => calculateHealth(), [activeCar]);
  const totalSpent = useMemo(
    () =>
      (activeCar?.history || [])
        .filter((s: any) => s.customName)
        .reduce((acc: number, curr: any) => acc + (curr.cost || 0), 0) || 0,
    [activeCar?.history],
  );

  const carName = activeCar?.brand
    ? `${activeCar.brand} ${activeCar.model}`
    : activeCar?.catalogCar?.model
      ? `${activeCar.catalogCar.model.brand.name} ${activeCar.catalogCar.model.name}`
      : "Selecciona un vehículo";

  const carYear = activeCar?.year || activeCar?.catalogCar?.year;

  const healthLabel =
    healthScore > 90 ? "Excelente" : healthScore > 70 ? "Regular" : "Crítico";
  const healthColor =
    healthScore > 90
      ? "text-emerald-400"
      : healthScore > 70
        ? "text-amber-400"
        : "text-rose-400";
  const healthBar =
    healthScore > 90
      ? "bg-emerald-500"
      : healthScore > 70
        ? "bg-amber-500"
        : "bg-rose-500";

  const stats = [
    {
      label: "Salud del Auto",
      value: `${healthScore}%`,
      meta: healthLabel,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      ),
      color:
        healthScore > 90
          ? "text-emerald-500"
          : healthScore > 70
            ? "text-amber-500"
            : "text-rose-500",
      bg:
        healthScore > 90
          ? "bg-emerald-500/10"
          : healthScore > 70
            ? "bg-amber-500/10"
            : "bg-rose-500/10",
    },
    {
      label: "Inversión Total",
      value: `$${totalSpent.toLocaleString()}`,
      meta: "en mantenimientos",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2v20" />
          <path d="m17 5-5-3-5 3" />
          <path d="m17 19-5 3-5-3" />
          <path d="M2 7h5c2.2 0 4 1.8 4 4s-1.8 4-4 4H2" />
          <path d="M22 17h-5c-2.2 0-4-1.8-4-4s1.8-4 4-4h5" />
        </svg>
      ),
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Kilometraje",
      value: activeCar
        ? `${(activeCar.currentKm || 0).toLocaleString()} km`
        : "0 km",
      meta: "recorridos",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m12 14 4-4" />
          <path d="M3.34 19a10 10 0 1 1 17.32 0" />
        </svg>
      ),
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Próximo Servicio",
      value: activeCar?.tasks?.[0]
        ? `${activeCar.tasks[0].frequencyKm?.toLocaleString()} km`
        : "N/A",
      meta: "estimado",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
  ];

  const pencilIcon = (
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
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  );

  return (
    <>
      {/* —— Mobile app home —— */}
      <div className="mobile-shell space-y-4 lg:hidden">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white">
              Fiate
            </h1>
            <p className="mt-1 text-sm text-zinc-500">Tu auto, en orden.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Actualizar datos"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 active:scale-95 transition-transform"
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
                className={spinning || isRefreshing ? "animate-spin" : ""}
              >
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
            </button>
            <ProfileAvatarLink
              name={user?.name}
              email={user?.email}
              avatarUrl={user?.avatarUrl}
            />
          </div>
        </div>

        <VehiclePills cars={cars} activeCarId={activeCarId} />

        <div className="app-card overflow-hidden">
          <div className="relative mx-3 mt-3 aspect-[16/10] overflow-hidden rounded-2xl bg-zinc-950">
            <Image
              src={activeCar?.imageUrl || "/march.png"}
              alt={carName}
              fill
              className="object-contain p-4"
              sizes="(max-width: 1024px) 100vw, 400px"
            />
          </div>

          <div className="space-y-4 p-4">
            <div>
              <h2 className="text-xl font-bold text-white">{carName}</h2>
              <p className="mt-0.5 text-sm text-zinc-500">
                {carYear ? `${carYear} · ` : ""}
                {activeCar?.licensePlate || "Sin placas"}
              </p>
            </div>

            <div className="flex items-end justify-between gap-3 rounded-2xl bg-zinc-950/70 px-4 py-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Kilometraje actual
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {(activeCar?.currentKm || 0).toLocaleString()} km
                </p>
              </div>
              {activeCar?.id && (
                <UpdateMileageModal
                  userCarId={activeCar.id}
                  currentKm={activeCar.currentKm || 0}
                  triggerClassName="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg shadow-orange-500/30"
                  trigger={pencilIcon}
                />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Salud
                </p>
                <p className={`text-sm font-bold ${healthColor}`}>
                  {healthScore} · {healthLabel}
                </p>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all ${healthBar}`}
                  style={{ width: `${healthScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="app-card flex flex-col items-center gap-2 px-2 py-4">
            <AddServiceModal
              cars={cars}
              activeCarId={activeCarId}
              buttonClass="flex flex-col items-center gap-2 w-full"
              buttonContent={
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg shadow-orange-500/30">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="M12 5v14" />
                    </svg>
                  </span>
                  <span className="text-xs font-semibold text-zinc-300">
                    Registrar
                  </span>
                </>
              }
            />
          </div>

          <Link
            href="/fuel"
            className="app-card flex flex-col items-center gap-2 px-2 py-4 transition-colors active:bg-zinc-800"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg shadow-orange-500/30">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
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
            </span>
            <span className="text-xs font-semibold text-zinc-300">
              Combustible
            </span>
          </Link>

          <Link
            href="/reminders"
            className="app-card flex flex-col items-center gap-2 px-2 py-4 transition-colors active:bg-zinc-800"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg shadow-orange-500/30">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="18" x="3" y="4" rx="2" />
                <line x1="16" x2="16" y1="2" y2="6" />
                <line x1="8" x2="8" y1="2" y2="6" />
                <line x1="3" x2="21" y1="10" y2="10" />
              </svg>
            </span>
            <span className="text-xs font-semibold text-zinc-300">Recordar</span>
          </Link>
        </div>

        {serviceHistory.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-bold text-white">Recientes</h3>
              <Link
                href="/services"
                className="text-xs font-semibold text-orange-500"
              >
                Ver todos
              </Link>
            </div>
            <div className="space-y-2">
              {serviceHistory.slice(0, 3).map((item: any) => (
                <div
                  key={item.id}
                  className="app-card flex items-center justify-between px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.customName}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {new Date(item.date).toLocaleDateString("es-ES", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-white">
                    ${(item.cost || 0).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!activeCar && (
          <div className="app-card p-6 text-center">
            <p className="text-sm text-zinc-400 mb-4">
              Agrega tu primer vehículo para empezar.
            </p>
            <AddVehicleModal catalogCars={[]} />
          </div>
        )}
      </div>

      {/* —— Desktop dashboard (unchanged structure) —— */}
      <div className="hidden lg:block text-zinc-900 dark:text-zinc-100 p-6 sm:p-8 transition-colors">
        <section className="space-y-8 max-w-7xl mx-auto">
          <div className="rounded-[32px] border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-6 sm:p-8 overflow-hidden relative group transition-colors">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-zinc-500/5 blur-[100px] group-hover:bg-zinc-500/10 transition-colors duration-700"></div>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between relative z-10">
              <div className="max-w-2xl space-y-6 w-full">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-teal-500 animate-pulse"></span>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500">
                    Vehículo activo
                  </p>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight sm:text-4xl lg:text-5xl">
                    {carName}
                  </h1>
                  <p className="mt-2 text-zinc-600 dark:text-zinc-400 text-base sm:text-lg">
                    {carYear ? `${carYear} · ` : ""}{" "}
                    {activeCar?.catalogCar?.trim || ""}{" "}
                    {activeCar?.licensePlate
                      ? ` · ${activeCar.licensePlate}`
                      : "Sin placas"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-4">
                  <AddVehicleModal catalogCars={[]} />
                  <Link
                    href="/services"
                    className="rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-3 font-bold text-sm hover:scale-105 transition-transform"
                  >
                    Ver Historial
                  </Link>
                </div>
              </div>

              <div className="relative aspect-video w-full lg:max-w-md">
                <div className="absolute inset-0 bg-zinc-500/5 rounded-[40px] blur-2xl"></div>
                <div className="relative h-full w-full rounded-[32px] bg-white/40 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 flex items-center justify-center">
                  <Image
                    src={activeCar?.imageUrl || "/march.png"}
                    alt="Vehículo"
                    width={400}
                    height={250}
                    className="object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] max-h-48 sm:max-h-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/20 p-6 hover:bg-white/80 dark:hover:bg-zinc-900/40 transition-all duration-300 group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`h-10 w-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}
                  >
                    {stat.icon}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    {stat.meta}
                  </span>
                </div>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-white group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[32px] border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-8 flex items-center gap-8 group">
              <div className="relative h-32 w-32 flex-shrink-0">
                <svg className="h-full w-full" viewBox="0 0 36 36">
                  <path
                    className="stroke-zinc-200 dark:stroke-zinc-800"
                    strokeWidth="3"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={`${healthScore > 90 ? "stroke-emerald-500" : healthScore > 70 ? "stroke-amber-500" : "stroke-rose-500"} transition-all duration-1000 ease-out`}
                    strokeWidth="3"
                    strokeDasharray={`${healthScore}, 100`}
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-zinc-900 dark:text-white">
                    {healthScore}%
                  </span>
                  <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-500">
                    Salud
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                  Estado Mecánico
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {healthScore > 90
                    ? "Tu vehículo está en condiciones óptimas. Sigue así para mantener su valor."
                    : healthScore > 70
                      ? "Tienes algunos servicios pendientes. Programarlos pronto evitará averías costosas."
                      : "¡Atención! Tu vehículo requiere mantenimiento urgente para garantizar su seguridad."}
                </p>
              </div>
            </div>

            <div className="rounded-[32px] border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-8 relative overflow-hidden group">
              <div className="absolute right-0 top-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2v20" />
                  <path d="m17 5-5-3-5 3" />
                  <path d="m17 19-5 3-5-3" />
                  <path d="M2 7h5c2.2 0 4 1.8 4 4s-1.8 4-4 4H2" />
                  <path d="M22 17h-5c-2.2 0-4-1.8-4-4s1.8-4 4-4h5" />
                </svg>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  Confianza de Mercado
                </p>
                <h3 className="mt-1 text-2xl font-bold text-zinc-900 dark:text-white">
                  Valor de Reventa
                </h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-zinc-900 dark:text-white">
                    +{healthScore > 80 ? "15" : healthScore > 50 ? "8" : "3"}%
                  </span>
                  <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                    sobre el valor base
                  </span>
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  Basado en tu historial y mantenimientos registrados en Fiate.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-6 sm:p-8 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                  Servicios Recientes
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Últimos mantenimientos registrados.
                </p>
              </div>
              <Link
                href="/services"
                className="text-xs font-bold text-orange-500 hover:text-orange-600"
              >
                Ver todos
              </Link>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left text-sm min-w-[500px]">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                      Fecha
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                      Servicio
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-zinc-500 text-right">
                      Costo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/50">
                  {serviceHistory.length > 0 ? (
                    serviceHistory.map((item: any) => (
                      <tr
                        key={item.id}
                        className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
                      >
                        <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">
                          {new Date(item.date).toLocaleDateString("es-ES", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </td>
                        <td className="px-6 py-4 font-bold text-zinc-800 dark:text-zinc-200">
                          {item.customName || "Mantenimiento"}
                        </td>
                        <td className="px-6 py-4 text-zinc-900 dark:text-white text-right font-bold">
                          ${item.cost?.toLocaleString() || 0}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-6 py-12 text-center text-zinc-500"
                      >
                        No hay servicios recientes.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
