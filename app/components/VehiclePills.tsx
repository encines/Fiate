"use client";

import { useState, useTransition } from "react";
import { setActiveCar } from "../actions/setActiveCar";
import { SimplifiedCar } from "../../lib/types";

interface VehiclePillsProps {
  cars: SimplifiedCar[];
  activeCarId: string | null | undefined;
}

export default function VehiclePills({ cars, activeCarId }: VehiclePillsProps) {
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const currentId = pendingId || activeCarId || cars[0]?.id || null;

  if (cars.length === 0) {
    return (
      <div className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-zinc-500">
        Sin vehículos
      </div>
    );
  }

  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {cars.map((car) => {
        const active = car.id === currentId;
        const label = `${car.brand} ${car.model}`.trim();
        return (
          <button
            key={car.id}
            type="button"
            disabled={isPending || active}
            onClick={() => {
              setPendingId(car.id);
              startTransition(async () => {
                try {
                  await setActiveCar(car.id);
                } finally {
                  setPendingId(null);
                }
              });
            }}
            className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium active:scale-95 transition-all ${
              active
                ? "border border-orange-500 bg-black text-white"
                : "border border-transparent bg-zinc-900 text-zinc-300"
            }`}
          >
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
              className={active ? "text-orange-500" : "text-zinc-500"}
            >
              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
              <circle cx="7" cy="17" r="2" />
              <circle cx="17" cy="17" r="2" />
            </svg>
            <span className="whitespace-nowrap">{label}</span>
            {active && (
              isPending && pendingId === car.id ? (
                <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
              )
            )}
          </button>
        );
      })}
    </div>
  );
}
