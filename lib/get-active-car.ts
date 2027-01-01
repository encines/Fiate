import { cookies } from "next/headers";
import { createClient } from "./supabase/server";
import { cache } from "react";
import { getCachedBatchSignedUrls } from "./signed-url-cache";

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

export interface AuthUserInfo {
  id: string;
  email: string;
  user_metadata: Record<string, any>;
}

/**
 * Valida la sesión usando getClaims() (verificación JWT local con JWKS, ~1ms)
 * con fallback a getUser() si es necesario, deduplicado por request.
 */
export const getAuthUser = cache(async (): Promise<AuthUserInfo | null> => {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const claims = claimsData?.claims as Record<string, any> | undefined;

  if (!claimsError && claims?.sub) {
    return {
      id: String(claims.sub),
      email: typeof claims.email === "string" ? claims.email : "",
      user_metadata:
        claims.user_metadata && typeof claims.user_metadata === "object"
          ? claims.user_metadata
          : {},
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;

  return {
    id: user.id,
    email: user.email || "",
    user_metadata: user.user_metadata || {},
  };
});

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

function buildCarSelect(opts: ActiveCarFetchOptions) {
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

  return selectParts.join(",\n");
}

/**
 * Carga ligera compartida por el Layout y páginas que solo requieren usuario + lista de autos.
 */
export const getUserShellData = cache(async () => {
  const [authUser, cookieStore] = await Promise.all([getAuthUser(), cookies()]);
  if (!authUser) return null;

  const supabase = await createClient();

  const [{ data: userData, error: userError }, { data: profileData }] =
    await Promise.all([
      supabase
        .from("User")
        .select(
          `
      id, email, name, plan, avatarUrl,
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
        .single(),
      supabase
        .from("profiles")
        .select("plan, avatar_url")
        .eq("id", authUser.id)
        .maybeSingle(),
    ]);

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

  const activeCarIdFromCookie = cookieStore.get("fiate_active_car")?.value;

  const userWithCars = user as unknown as UserWithCars;
  const cars = userWithCars.cars || [];
  const cookieCarExists = cars.some((c) => c.id === activeCarIdFromCookie);
  const targetCarId = cookieCarExists ? activeCarIdFromCookie : cars[0]?.id || null;

  // Firmar imágenes de autos con caché de 45 min (0 llamadas HTTP en navegaciones repetidas)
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

  // Resolver avatar (puede ser URL http o path relativo en el bucket "avatars" usado por fiate-app)
  const meta = authUser.user_metadata || {};
  const rawAvatar =
    (typeof (user as unknown as { avatarUrl?: string | null }).avatarUrl ===
      "string" &&
      (user as unknown as { avatarUrl?: string | null }).avatarUrl) ||
    (typeof profileData?.avatar_url === "string" && profileData.avatar_url) ||
    (typeof meta.avatar_url === "string" && meta.avatar_url) ||
    (typeof meta.picture === "string" && meta.picture) ||
    null;

  const avatarStoragePath =
    rawAvatar && !rawAvatar.startsWith("http") && !rawAvatar.startsWith("data:")
      ? rawAvatar.startsWith("avatars/")
        ? rawAvatar.slice("avatars/".length)
        : rawAvatar
      : null;

  const [docUrlMap, vehicleUrlMap, avatarUrlMap] = await Promise.all([
    getCachedBatchSignedUrls(supabase, "documents", docPaths),
    getCachedBatchSignedUrls(supabase, "vehicles", vehiclePaths),
    avatarStoragePath
      ? getCachedBatchSignedUrls(supabase, "avatars", [avatarStoragePath])
      : Promise.resolve(new Map<string, string>()),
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

  const avatarUrl = avatarStoragePath
    ? avatarUrlMap.get(avatarStoragePath) ?? null
    : rawAvatar;

  // Normalizar plan PRO leyendo tanto "User" como "profiles" (compatibilidad con fiate-app)
  const isProFromUser =
    typeof user.plan === "string" && user.plan.trim().toUpperCase() === "PRO";
  const isProFromProfile =
    typeof profileData?.plan === "string" &&
    profileData.plan.trim().toUpperCase() === "PRO";
  const resolvedPlan =
    isProFromUser || isProFromProfile
      ? "PRO"
      : (typeof user.plan === "string" && user.plan.trim().toUpperCase()) ||
        "STANDARD";

  return {
    user: {
      id: user.id,
      email: user.email,
      name: (user as unknown as { name?: string | null }).name ?? null,
      plan: resolvedPlan,
      avatarUrl,
    },
    cars: processedCars,
    activeCarId: targetCarId,
    activeCarImageUrl: activeCarSummary?.imageUrl ?? null,
  };
});

/**
 * Obtiene el auto activo seleccionando únicamente las relaciones requeridas por la vista.
 * Cuando la cookie fiate_active_car ya está presente, lanza la consulta del auto EN PARALELO
 * con getUserShellData() para reducir a 1 solo roundtrip de base de datos.
 */
export async function getActiveCarData(options?: ActiveCarFetchOptions) {
  const opts: ActiveCarFetchOptions = options ?? {
    includeTasks: true,
    includeHistory: true,
    signHistoryImages: true,
    includeReminders: true,
    includeChecks: true,
    includeDocuments: true,
    includeFuelLogs: true,
  };

  const [cookieStore, supabase] = await Promise.all([cookies(), createClient()]);
  const cookieCarId = cookieStore.get("fiate_active_car")?.value || null;
  const selectQuery = buildCarSelect(opts);

  // Ejecutar shell y consulta del auto en paralelo si ya conocemos el ID desde la cookie
  const [shell, prefetchedCarRes] = await Promise.all([
    getUserShellData(),
    cookieCarId
      ? supabase
          .from("UserCar")
          .select(selectQuery)
          .eq("id", cookieCarId)
          .single()
      : Promise.resolve({ data: null }),
  ]);

  if (!shell) return null;

  let activeCar: Record<string, any> | null = null;

  if (shell.activeCarId) {
    if (cookieCarId && shell.activeCarId === cookieCarId && prefetchedCarRes.data) {
      activeCar = prefetchedCarRes.data as Record<string, any>;
    } else {
      const { data } = await supabase
        .from("UserCar")
        .select(selectQuery)
        .eq("id", shell.activeCarId)
        .single();
      activeCar = data as Record<string, any> | null;
    }

    if (activeCar) {
      if (shell.activeCarImageUrl) {
        activeCar.imageUrl = shell.activeCarImageUrl;
      }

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
          const signedMap = await getCachedBatchSignedUrls(
            supabase,
            "documents",
            historyPaths,
          );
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
