import { cookies } from "next/headers";
import { createClient } from "./supabase/server";
import { cache } from "react";

export interface UserCarSummary {
  id: string;
  imageUrl: string | null;
  licensePlate: string | null;
  currentKm: number;
  brand: string | null;
  model: string | null;
  year: number | null;
  catalogCar?: {
    year: number;
    model: {
      name: string;
      brand: { name: string };
    };
  } | null;
}

interface UserWithCars {
  id: string;
  email: string;
  name?: string | null;
  plan: string;
  cars: UserCarSummary[];
}

export interface ActiveCarFetchOptions {
  includeTasks?: boolean;
  includeHistory?: boolean;
  signHistoryImages?: boolean;
  includeReminders?: boolean;
  includeChecks?: boolean;
  includeDocuments?: boolean;
  includeFuelLogs?: boolean;
}

/**
 * Deduplica supabase.auth.getUser() durante todo el ciclo de vida del request.
 */
export const getAuthUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user;
});

/**
 * Firma en lote (1 sola llamada HTTP por bucket) múltiples rutas de Storage.
 */
async function batchSignUrls(
  supabase: Awaited<ReturnType<typeof createClient>>,
  bucket: string,
  paths: string[],
  expiresIn = 3600,
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
  if (uniquePaths.length === 0) return map;

  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrls(uniquePaths, expiresIn);

  if (data) {
    for (const item of data) {
      if (item.path && item.signedUrl) {
        map.set(item.path, item.signedUrl);
      }
    }
  }
  return map;
}

function extractFirstPath(raw: string | null | undefined): {
  bucket: "documents" | "vehicles" | null;
  path: string | null;
} {
  if (!raw || raw.startsWith("http") || raw.startsWith("data:")) {
    return { bucket: null, path: null };
  }
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && typeof parsed[0] === "string" && parsed[0]) {
        return { bucket: "documents", path: parsed[0] };
      }
    } catch {
      return { bucket: null, path: null };
    }
    return { bucket: null, path: null };
  }
  return { bucket: "vehicles", path: raw };
}

/**
 * Carga ligera compartida por el Layout y páginas que solo requieren usuario + lista de autos.
 * Evita traer las 6 tablas hijas cuando no se necesitan.
 */
export const getUserShellData = cache(async () => {
  const authUser = await getAuthUser();
  if (!authUser) return null;

  const supabase = await createClient();

  const { data: userData, error: userError } = await supabase
    .from("User")
    .select(
      `
      id, email, name, plan,
      cars:UserCar (
        id, imageUrl, licensePlate, currentKm, brand, model, year,
        catalogCar:CatalogCar (
          year,
          model:CarModel (
            name,
            brand:Brand ( name )
          )
        )
      )
    `,
    )
    .eq("id", authUser.id)
    .single();

  let user = userData;

  if (userError || !user) {
    const { data: newUser, error: createError } = await supabase
      .from("User")
      .insert({
        id: authUser.id,
        email: authUser.email,
        name: authUser.user_metadata?.full_name || "Usuario",
        plan: "STANDARD",
      })
      .select()
      .single();

    if (createError || !newUser) {
      console.error("Error auto-creando perfil:", createError);
      return null;
    }
    user = { ...newUser, cars: [] } as typeof userData;
  }

  if (!user) return null;

  const cookieStore = await cookies();
  const activeCarIdFromCookie = cookieStore.get("fiate_active_car")?.value;

  const userWithCars = user as unknown as UserWithCars;
  const cars = userWithCars.cars || [];
  const cookieCarExists = cars.some((c) => c.id === activeCarIdFromCookie);
  const targetCarId = cookieCarExists ? activeCarIdFromCookie : cars[0]?.id || null;

  // Firmar imágenes de autos en lote (en paralelo por bucket)
  const docPaths: string[] = [];
  const vehiclePaths: string[] = [];
  for (const c of cars) {
    const extracted = extractFirstPath(c.imageUrl);
    if (extracted.bucket === "documents" && extracted.path) {
      docPaths.push(extracted.path);
    } else if (extracted.bucket === "vehicles" && extracted.path) {
      vehiclePaths.push(extracted.path);
    }
  }

  const [docUrlMap, vehicleUrlMap] = await Promise.all([
    batchSignUrls(supabase, "documents", docPaths),
    batchSignUrls(supabase, "vehicles", vehiclePaths),
  ]);

  const processedCars = cars.map((c: UserCarSummary) => {
    let url: string | null = c.imageUrl;
    const extracted = extractFirstPath(c.imageUrl);
    if (extracted.bucket === "documents" && extracted.path) {
      url = docUrlMap.get(extracted.path) ?? null;
    } else if (extracted.bucket === "vehicles" && extracted.path) {
      url = vehicleUrlMap.get(extracted.path) ?? null;
    }

    return {
      id: c.id,
      brand: c.brand || c.catalogCar?.model?.brand?.name || "Genérico",
      model: c.model || c.catalogCar?.model?.name || "Vehículo",
      year: c.year || c.catalogCar?.year,
      imageUrl: url,
      licensePlate: c.licensePlate,
    };
  });

  const activeCarSummary = processedCars.find((c) => c.id === targetCarId) || null;

  const meta = authUser.user_metadata || {};
  const avatarUrl =
    (typeof meta.avatar_url === "string" && meta.avatar_url) ||
    (typeof meta.picture === "string" && meta.picture) ||
    null;

  return {
    user: {
      id: user.id,
      email: user.email,
      name: (user as unknown as { name?: string | null }).name ?? null,
      plan: user.plan,
      avatarUrl,
    },
    cars: processedCars,
    activeCarId: targetCarId,
    activeCarImageUrl: activeCarSummary?.imageUrl ?? null,
  };
});

/**
 * Obtiene el auto activo seleccionando únicamente las relaciones requeridas por la vista.
 * Si se llama sin argumentos, mantiene compatibilidad cargando todo.
 */
export async function getActiveCarData(options?: ActiveCarFetchOptions) {
  const shell = await getUserShellData();
  if (!shell) return null;

  const opts: ActiveCarFetchOptions = options ?? {
    includeTasks: true,
    includeHistory: true,
    signHistoryImages: true,
    includeReminders: true,
    includeChecks: true,
    includeDocuments: true,
    includeFuelLogs: true,
  };

  let activeCar: Record<string, any> | null = null;

  if (shell.activeCarId) {
    const supabase = await createClient();

    const selectParts = [
      "*",
      `catalogCar:CatalogCar (
        year,
        model:CarModel (
          name,
          brand:Brand ( name )
        )
      )`,
    ];

    if (opts.includeTasks) selectParts.push("tasks:MaintenanceTask (*)");
    if (opts.includeHistory) selectParts.push("history:ServiceHistory (*)");
    if (opts.includeReminders) selectParts.push("reminders:Reminder (*)");
    if (opts.includeChecks) selectParts.push("maintenanceChecks:MaintenanceCheck (*)");
    if (opts.includeDocuments) selectParts.push("documents:CarDocument (*)");
    if (opts.includeFuelLogs) selectParts.push("fuelLogs:FuelLog (*)");

    const { data } = await supabase
      .from("UserCar")
      .select(selectParts.join(",\n"))
      .eq("id", shell.activeCarId)
      .single();

    activeCar = data as Record<string, any> | null;

    if (activeCar) {
      // Reutilizar la URL ya firmada en getUserShellData (cero llamadas extra a Storage)
      if (shell.activeCarImageUrl) {
        activeCar.imageUrl = shell.activeCarImageUrl;
      }

      // Firmar fotos del historial de servicios en 1 sola llamada batch (solo cuando se solicite)
      if (opts.signHistoryImages && Array.isArray(activeCar.history)) {
        const historyPaths: string[] = [];
        const pathByIndex = new Map<number, string>();

        activeCar.history.forEach((h: any, idx: number) => {
          if (typeof h.imageUrl === "string" && h.imageUrl.startsWith("[")) {
            try {
              const paths = JSON.parse(h.imageUrl);
              if (Array.isArray(paths) && typeof paths[0] === "string" && paths[0]) {
                historyPaths.push(paths[0]);
                pathByIndex.set(idx, paths[0]);
              }
            } catch {
              // ignore invalid JSON
            }
          }
        });

        if (historyPaths.length > 0) {
          const signedMap = await batchSignUrls(supabase, "documents", historyPaths);
          activeCar.history = activeCar.history.map((h: any, idx: number) => {
            const path = pathByIndex.get(idx);
            if (path && signedMap.has(path)) {
              return { ...h, imageUrl: signedMap.get(path) };
            }
            return h;
          });
        }
      }
    }
  }

  return {
    user: shell.user,
    activeCar,
    cars: shell.cars,
    activeCarId: activeCar?.id || shell.activeCarId || null,
  };
}
