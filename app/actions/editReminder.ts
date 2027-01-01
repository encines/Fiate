"use server";

import { createClient } from "../../lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function editReminder(prevState: any, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user: sbUser },
  } = await supabase.auth.getUser();

  if (!sbUser?.email) return { error: "No autorizado." };

  const reminderId = String(formData.get("reminderId") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const date = String(formData.get("date") || "").trim();
  const detail = String(formData.get("detail") || "").trim() || null;

  if (!reminderId || !title || !date) {
    return { error: "Título y fecha son obligatorios." };
  }

  try {
    const { data: reminder, error: fetchError } = await supabase
      .from("Reminder")
      .select("id, UserCar(userId)")
      .eq("id", reminderId)
      .single();

    if (fetchError || !reminder) {
      return { error: "Recordatorio no encontrado." };
    }

    const userCar = reminder.UserCar as unknown as
      | { userId?: string }
      | { userId?: string }[]
      | null;
    const owner = Array.isArray(userCar) ? userCar[0] : userCar;

    if (owner?.userId !== sbUser.id) {
      return { error: "No autorizado para editar este recordatorio." };
    }

    const { error: updateError } = await supabase
      .from("Reminder")
      .update({ title, date, detail })
      .eq("id", reminderId);

    if (updateError) throw updateError;

    revalidatePath("/reminders");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("Error al editar recordatorio:", error);
    return { error: "Error al guardar los cambios." };
  }
}
