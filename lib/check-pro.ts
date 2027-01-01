import type { SupabaseClient } from "@supabase/supabase-js";

function isProValue(plan: unknown): boolean {
  return typeof plan === "string" && plan.trim().toUpperCase() === "PRO";
}

/**
 * Verifica si un usuario tiene plan PRO revisando tanto "User" como "profiles"
 * (compatibilidad total con fiate-app / RevenueCat).
 */
export async function isUserPro(
  supabase: SupabaseClient,
  userId: string,
  knownUserPlan?: unknown,
): Promise<boolean> {
  if (isProValue(knownUserPlan)) return true;

  const [{ data: userRow }, { data: profileRow }] = await Promise.all([
    knownUserPlan !== undefined
      ? Promise.resolve({ data: null })
      : supabase.from("User").select("plan").eq("id", userId).maybeSingle(),
    supabase.from("profiles").select("plan").eq("id", userId).maybeSingle(),
  ]);

  return isProValue(userRow?.plan) || isProValue(profileRow?.plan);
}
