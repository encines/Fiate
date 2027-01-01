"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import AddReminderModal from "./AddReminderModal";
import PushNotificationsCard from "./PushNotificationsCard";
import VehiclePills from "./VehiclePills";
import ConfirmModal from "./ConfirmModal";
import { deleteReminder } from "../actions/deleteReminder";
import { editReminder } from "../actions/editReminder";
import type { SimplifiedCar } from "../../lib/types";

interface ReminderItem {
  id: string;
  title: string;
  date: string;
  detail?: string | null;
}

interface RemindersProps {
  activeCar?: any;
  cars?: SimplifiedCar[];
  activeCarId?: string | null;
}

function startOfLocalDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function parseReminderDate(raw: string): Date {
  // Evita desfases de zona horaria cuando la fecha viene como YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const dt = new Date(raw);
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

function toDateInputValue(raw: string): string {
  const d = parseReminderDate(raw);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatShortDate(raw: string): string {
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
  })
    .format(parseReminderDate(raw))
    .replace(".", "");
}

function getUrgencyInfo(raw: string): {
  label: string;
  tone: "danger" | "warning" | "success";
  isOverdue: boolean;
} {
  const today = startOfLocalDay(new Date());
  const target = parseReminderDate(raw);
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < 0) {
    return { label: "Vencido", tone: "danger", isOverdue: true };
  }
  if (diffDays === 0) {
    return { label: "Hoy", tone: "warning", isOverdue: false };
  }
  if (diffDays === 1) {
    return { label: "Mañana", tone: "warning", isOverdue: false };
  }
  if (diffDays <= 7) {
    return { label: `En ${diffDays} días`, tone: "warning", isOverdue: false };
  }
  if (diffDays <= 30) {
    const weeks = Math.ceil(diffDays / 7);
    return {
      label: weeks === 1 ? "En 1 semana" : `En ${weeks} semanas`,
      tone: "success",
      isOverdue: false,
    };
  }
  const months = Math.ceil(diffDays / 30);
  return {
    label: months === 1 ? "En 1 mes" : `En ${months} meses`,
    tone: "success",
    isOverdue: false,
  };
}

export default function Reminders({
  activeCar,
  cars = [],
  activeCarId = null,
}: RemindersProps) {
  const [editingItem, setEditingItem] = useState<ReminderItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReminderItem | null>(null);
  const [isDeleting, startDelete] = useTransition();
  const [mounted, setMounted] = useState(false);

  const [editState, editFormAction, isEditing] = useActionState(
    editReminder,
    undefined,
  );

  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggered = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (editState?.success) {
      setEditingItem(null);
      toast.success("Recordatorio actualizado.");
    }
    if (editState?.error) {
      toast.error(editState.error);
    }
  }, [editState]);

  useEffect(() => {
    if (!editingItem) return;
    document.body.classList.add("lock-scroll");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditingItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("lock-scroll");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [editingItem]);

  const carName = useMemo(() => {
    if (!activeCar) return "";
    if (activeCar.brand) {
      return `${activeCar.brand} ${activeCar.model || ""}`.trim();
    }
    if (activeCar.catalogCar?.model) {
      return `${activeCar.catalogCar.model.brand?.name || ""} ${activeCar.catalogCar.model.name || ""}`.trim();
    }
    return "";
  }, [activeCar]);

  const reminders: ReminderItem[] = useMemo(() => {
    const raw: ReminderItem[] = activeCar?.reminders || [];
    return [...raw].sort(
      (a, b) =>
        parseReminderDate(a.date).getTime() -
        parseReminderDate(b.date).getTime(),
    );
  }, [activeCar?.reminders]);

  const { upcoming, past } = useMemo(() => {
    const upcomingList: ReminderItem[] = [];
    const pastList: ReminderItem[] = [];
    for (const r of reminders) {
      if (getUrgencyInfo(r.date).isOverdue) {
        pastList.push(r);
      } else {
        upcomingList.push(r);
      }
    }
    return { upcoming: upcomingList, past: pastList };
  }, [reminders]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    setEditingItem(null);
    startDelete(async () => {
      const res = await deleteReminder(id);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success("Recordatorio eliminado.");
      }
    });
  };

  const clearLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const renderCard = (item: ReminderItem) => {
    const { label, tone, isOverdue } = getUrgencyInfo(item.date);

    const accentClass =
      tone === "danger"
        ? "bg-rose-500"
        : tone === "warning"
          ? "bg-amber-500"
          : "bg-emerald-500";

    const badgeClass =
      tone === "danger"
        ? "bg-rose-500/15 text-rose-400"
        : tone === "warning"
          ? "bg-amber-500/15 text-amber-400"
          : "bg-emerald-500/15 text-emerald-400";

    const dotClass =
      tone === "danger"
        ? "bg-rose-500"
        : tone === "warning"
          ? "bg-amber-400"
          : "bg-emerald-400";

    const borderClass = isOverdue
      ? "border-rose-500/35"
      : "border-zinc-200 dark:border-zinc-800/80";

    return (
      <div
        key={item.id}
        role="button"
        tabIndex={0}
        onTouchStart={() => {
          longPressTriggered.current = false;
          clearLongPress();
          longPressTimer.current = setTimeout(() => {
            longPressTriggered.current = true;
            setDeleteTarget(item);
          }, 550);
        }}
        onTouchEnd={clearLongPress}
        onTouchMove={clearLongPress}
        onContextMenu={(e) => {
          e.preventDefault();
          setDeleteTarget(item);
        }}
        onClick={() => {
          if (longPressTriggered.current) {
            longPressTriggered.current = false;
            return;
          }
          setEditingItem(item);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setEditingItem(item);
          }
        }}
        className={`group relative flex cursor-pointer select-none items-center overflow-hidden rounded-2xl border bg-zinc-900/90 lg:bg-white dark:lg:bg-zinc-900/80 transition-all active:scale-[0.99] ${borderClass}`}
      >
        {/* Barra lateral de acento */}
        <span className={`w-1.5 shrink-0 self-stretch ${accentClass}`} />

        <div className="min-w-0 flex-1 px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
              {label}
            </span>
            <span className="text-xs font-medium text-zinc-500">
              {formatShortDate(item.date)}
            </span>
          </div>

          <h3 className="mt-2 truncate text-[15px] font-bold text-white lg:text-zinc-900 dark:lg:text-white">
            {item.title}
          </h3>

          {item.detail && (
            <p className="mt-0.5 line-clamp-2 text-xs text-zinc-500">
              {item.detail}
            </p>
          )}
        </div>

        <div className="pr-4 text-zinc-500 group-hover:text-zinc-300 transition-colors">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
        </div>
      </div>
    );
  };

  if (!activeCar) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 pt-[calc(1rem+env(safe-area-inset-top))] lg:max-w-[1320px] lg:p-8">
        <div className="app-card lg:glass-panel p-12 text-center text-zinc-400">
          Por favor selecciona un vehículo para ver sus recordatorios.
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 space-y-5 lg:max-w-[1320px] lg:p-8">
      {/* Encabezado estilo app móvil */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white lg:text-zinc-900 dark:lg:text-white">
            Recordatorios
          </h1>
          {carName && (
            <p className="mt-0.5 text-sm text-zinc-500">{carName}</p>
          )}
        </div>

        <AddReminderModal
          userCarId={activeCar.id}
          triggerClassName="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg shadow-orange-500/30 hover:bg-orange-400 active:scale-95 transition-all"
          trigger={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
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
          }
        />
      </div>

      {/* Pills de vehículos en móvil */}
      <div className="lg:hidden">
        <VehiclePills cars={cars} activeCarId={activeCarId} />
      </div>

      {/* Barra resumen: Próximos | Vencidos | Total */}
      <div className="grid grid-cols-3 rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-900/90 lg:bg-white dark:lg:bg-zinc-900/80 py-5 text-center">
        <div>
          <p className="text-2xl font-bold text-white lg:text-zinc-900 dark:lg:text-white">
            {upcoming.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Próximos</p>
        </div>
        <div>
          <p
            className={`text-2xl font-bold ${
              past.length > 0
                ? "text-rose-500"
                : "text-white lg:text-zinc-900 dark:lg:text-white"
            }`}
          >
            {past.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Vencidos</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-white lg:text-zinc-900 dark:lg:text-white">
            {reminders.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Total</p>
        </div>
      </div>

      {reminders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/50 lg:bg-white/60 dark:lg:bg-zinc-900/40 p-10 text-center">
          <p className="text-sm font-semibold text-zinc-300 lg:text-zinc-700 dark:lg:text-zinc-300">
            No tienes recordatorios activos
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Toca el botón + para programar verificación, seguro o tenencia.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Sección Vencidos */}
          {past.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <h2 className="text-base font-bold text-white lg:text-zinc-900 dark:lg:text-white">
                    Vencidos
                  </h2>
                </div>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-500/15 px-2 text-xs font-bold text-rose-400">
                  {past.length}
                </span>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {past.map(renderCard)}
              </div>
            </section>
          )}

          {/* Sección Próximos */}
          {upcoming.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <h2 className="text-base font-bold text-white lg:text-zinc-900 dark:lg:text-white">
                    Próximos
                  </h2>
                </div>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-emerald-500/15 px-2 text-xs font-bold text-emerald-400">
                  {upcoming.length}
                </span>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {upcoming.map(renderCard)}
              </div>
            </section>
          )}

          <p className="pt-1 text-center text-xs text-zinc-500">
            Toca para editar · mantén presionado para eliminar
          </p>
        </div>
      )}

      <PushNotificationsCard />

      {/* Modal de Edición (Bottom-sheet en móvil) */}
      {mounted &&
        editingItem &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Editar recordatorio"
            onClick={() => setEditingItem(null)}
          >
            <div
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-8 shadow-2xl max-h-[92dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden" />
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                  Editar Recordatorio
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  aria-label="Cerrar"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  ✕
                </button>
              </div>

              <form action={editFormAction} className="space-y-5">
                <input
                  type="hidden"
                  name="reminderId"
                  value={editingItem.id}
                />

                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    Título / Trámite
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    defaultValue={editingItem.title}
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    Fecha de vencimiento
                  </label>
                  <input
                    type="date"
                    name="date"
                    required
                    defaultValue={toDateInputValue(editingItem.date)}
                    className="appearance-none w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    Notas / Detalles
                  </label>
                  <textarea
                    name="detail"
                    rows={3}
                    defaultValue={editingItem.detail || ""}
                    placeholder="Opcional..."
                    className="w-full resize-none rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setDeleteTarget(editingItem)}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-500 hover:bg-rose-500/20 active:scale-95 transition-all"
                  >
                    Eliminar
                  </button>
                  <button
                    type="submit"
                    disabled={isEditing}
                    className="flex-1 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-orange-400 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {isEditing ? "Guardando..." : "Guardar cambios"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {deleteTarget && (
        <ConfirmModal
          isOpen={Boolean(deleteTarget)}
          title="Eliminar recordatorio"
          message={`¿Seguro que quieres eliminar "${deleteTarget.title}"?`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
