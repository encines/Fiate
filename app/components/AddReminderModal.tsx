"use client";

import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { addReminder } from "../actions/addReminder";

interface AddReminderModalProps {
  userCarId: string;
  trigger?: React.ReactNode;
  triggerClassName?: string;
}

export default function AddReminderModal({
  userCarId,
  trigger,
  triggerClassName,
}: AddReminderModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    addReminder,
    undefined,
  );

  useEffect(() => {
    if (state?.success) {
      setIsOpen(false);
      toast.success("Recordatorio creado.");
    }
    if (state?.error) {
      toast.error(state.error);
    }
  }, [state]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add("lock-scroll");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("lock-scroll");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Nuevo recordatorio"
        className={
          triggerClassName ||
          "rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-400 active:scale-95 transition-all"
        }
      >
        {trigger ?? "+ Nuevo Recordatorio"}
      </button>

      {isOpen &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Nuevo recordatorio"
            onClick={() => setIsOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl p-6 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-8 max-h-[92dvh] overflow-y-auto transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden" />
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
                  Nuevo Recordatorio
                </h3>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Cerrar"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                >
                  ✕
                </button>
              </div>

              <form action={formAction} className="space-y-5">
                <input type="hidden" name="userCarId" value={userCarId} />

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                    Título / Trámite
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    placeholder="Ej: Verificación vehicular, Pago de tenencia..."
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder:text-zinc-400"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                    Fecha de vencimiento
                  </label>
                  <input
                    type="date"
                    name="date"
                    required
                    className="appearance-none w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                    Notas / Detalles
                  </label>
                  <textarea
                    name="detail"
                    rows={3}
                    placeholder="Ej: Agenda cita con anticipación..."
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none transition-all placeholder:text-zinc-400"
                  ></textarea>
                </div>

                {state?.error && (
                  <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3">
                    <p className="text-xs font-medium text-red-500">
                      {state.error}
                    </p>
                  </div>
                )}

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 rounded-xl px-4 py-3 text-sm font-bold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex-1 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-orange-500/20 hover:bg-orange-400 disabled:opacity-50 active:scale-[0.98] transition-all"
                  >
                    {isPending ? "Creando..." : "Crear"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
