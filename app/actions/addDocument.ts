"use server";

import { randomUUID } from "crypto";
import { createClient } from "../../lib/supabase/server";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "../../lib/supabase";
import { DocumentSchema } from "../../lib/validations";
import { isUserPro } from "../../lib/check-pro";

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function addDocument(prevState: any, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user: sbUser },
  } = await supabase.auth.getUser();

  if (!sbUser?.email) {
    return { error: "No autorizado." };
  }

  const rawData = {
    userCarId: formData.get("userCarId"),
    type: formData.get("type"),
    name: formData.get("name"),
    expiryDate: formData.get("expiryDate") || undefined,
  };

  const parsed = DocumentSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { userCarId, type, name, expiryDate } = parsed.data;

  try {
    // 1. Verificar propiedad del coche por userId
    const { data: userCar, error: carError } = await supabase
      .from("UserCar")
      .select("id, userId, User(plan)")
      .eq("id", userCarId)
      .eq("userId", sbUser.id)
      .single();

    if (carError || !userCar) {
      return { error: "Vehículo no encontrado o no autorizado." };
    }

    const userRelation = userCar.User as unknown as
      | { plan?: string }
      | { plan?: string }[]
      | null;
    const knownPlan = Array.isArray(userRelation)
      ? userRelation[0]?.plan
      : userRelation?.plan;
    const isPro = await isUserPro(supabase, sbUser.id, knownPlan);

    // 2. Validar todas las imágenes (tanto File como data:image base64)
    const rawItems = formData.getAll("image");
    const preparedImages: Array<{
      buffer: Buffer;
      contentType: string;
      ext: string;
    }> = [];

    for (const item of rawItems) {
      if (item instanceof File && item.size > 0) {
        const ext = ALLOWED_IMAGE_MIME[item.type.toLowerCase()];
        if (!ext) {
          return {
            error: `Formato no permitido en ${item.name}. Usa JPG, PNG o WEBP.`,
          };
        }
        if (item.size > MAX_IMAGE_BYTES) {
          return {
            error: `El archivo ${item.name} no debe superar los 10 MB.`,
          };
        }
        const buffer = Buffer.from(await item.arrayBuffer());
        preparedImages.push({ buffer, contentType: item.type, ext });
      } else if (typeof item === "string" && item.startsWith("data:image/")) {
        const commaIdx = item.indexOf(",");
        if (commaIdx === -1) continue;
        const meta = item.slice(0, commaIdx);
        const base64Data = item.slice(commaIdx + 1);
        const contentType = meta.slice(5).split(";")[0].toLowerCase();
        const ext = ALLOWED_IMAGE_MIME[contentType];
        if (!ext) {
          return {
            error: "Formato de imagen no permitido. Usa JPG, PNG o WEBP.",
          };
        }
        const buffer = Buffer.from(base64Data, "base64");
        if (buffer.length === 0) continue;
        if (buffer.length > MAX_IMAGE_BYTES) {
          return { error: "Cada imagen no debe superar los 10 MB." };
        }
        preparedImages.push({ buffer, contentType, ext });
      }
    }

    if (!isPro && preparedImages.length > 1) {
      return {
        error:
          "El plan Estándar permite hasta 1 foto por documento. ¡Mejora a Fiate PRO para fotos ilimitadas!",
      };
    }

    const uploadedPaths: string[] = [];

    for (const img of preparedImages) {
      const fileName = `${randomUUID()}.${img.ext}`;
      const filePath = `user_${userCar.userId}/car_${userCarId}/${fileName}`;

      const { data, error: uploadError } = await supabaseAdmin.storage
        .from("documents")
        .upload(filePath, img.buffer, {
          contentType: img.contentType,
          upsert: false,
        });

      if (uploadError) {
        console.error("Error al subir a Supabase:", uploadError);
        continue;
      }

      uploadedPaths.push(data.path);
    }

    // 3. Crear documento en Supabase
    const { error: insertError } = await supabase.from("CarDocument").insert({
      userCarId,
      type,
      name,
      imageUrl: JSON.stringify(uploadedPaths),
      expiryDate: expiryDate || null,
    });

    if (insertError) throw insertError;

    revalidatePath("/documents");
    revalidatePath("/mycar");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Error al guardar el documento." };
  }
}
