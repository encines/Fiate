"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAuthUser } from "../../lib/get-active-car";
import { verifyCarOwnership } from "../../lib/verify-ownership";

export async function setActiveCar(carId: string) {
  const user = await getAuthUser();
  if (!user) return { error: "No autorizado" };

  const ownership = await verifyCarOwnership(carId, user.id);
  if (!ownership.valid) {
    return { error: ownership.error };
  }

  const cookieStore = await cookies();
  cookieStore.set("fiate_active_car", carId, {
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 días
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  revalidatePath("/", "layout");
  return { success: true };
}
