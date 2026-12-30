"use client";

import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { updateMileage } from "../actions/updateMileage";

interface UpdateMileageModalProps {
  userCarId: string;
  currentKm: number;
  trigger?: React.ReactNode;
  triggerClassName?: string;
}

const QUICK_INCREMENTS = [100, 500, 1000];

export default function UpdateMileageModal({
  userCarId,
  currentKm,
  trigger,
  triggerClassName,
}: UpdateMileageModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [kmValue, setKmValue] = useState(String(currentKm));
  const [state, formAction, isPending] = useActionState(
    updateMileage,
    undefined,
  );

  useEffect(() => {
    setKmValue(String(currentKm));
  }, [currentKm, isOpen]);

  useEffect(() => {
    if (state?.success) {
      setIsOpen(false);
      toast.success("Kilometraje actualizado.");
    }
  }, [state]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const addIncrement = (delta: number) => {
    const parsed = Number(kmValue) || 0;
    setKmValue(String(parsed + delta));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={
          triggerClassName ||
          "mt-2 text-xs font-semibold text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 underline decoration-orange-400/30 underline-offset-4 transition-colors"
        }
        aria-label="Actualizar kilometraje"
      >
        {trigger ?? "Actualizar"}
      </button>

      {isOpen &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Actualizar kilometraje"
            onClick={() => setIsOpen(false)}
          >
            <div
              className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 shadow-2xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-6 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden" />
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                  Actualizar Kilometraje
                </h3>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Cerrar"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white"
                >
                  ✕
                </button>
              </div>

              <form action={formAction} className="space-y-4">
                <input type="hidden" name="userCarId" value={userCarId} />

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Nuevo Kilometraje (km)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    name="newKm"
                    value={kmValue}
                    onChange={(e) => setKmValue(e.target.value)}
                    min={0}
                    required
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3.5 py-2.5 text-zinc-900 dark:text-white font-semibold focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  <div className="mt-2.5 flex gap-2">
                    {QUICK_INCREMENTS.map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() => addIncrement(delta)}
                        className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-700/80 bg-zinc-100/70 dark:bg-zinc-800/80 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 active:scale-95 transition-transform"
                      >
                        +{delta.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                {state?.error && (
                  <p className="text-sm text-red-500">{state.error}</p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-500 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex-1 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-400 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {isPending ? "Guardando..." : "Guardar"}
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
