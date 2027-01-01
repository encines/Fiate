"use server";

import { createClient } from "../../lib/supabase/server";
import { getActiveCarData } from "../../lib/get-active-car";

export interface AssistantHistoryItem {
  role: "user" | "model";
  text: string;
}

function extractCatalogDetails(catalogCar: any) {
  if (!catalogCar) {
    return { brand: "", model: "", year: null, engine: "", trim: "" };
  }
  const cc = Array.isArray(catalogCar) ? catalogCar[0] : catalogCar;
  if (!cc) return { brand: "", model: "", year: null, engine: "", trim: "" };

  const modelNode = Array.isArray(cc.model) ? cc.model[0] : cc.model;
  const brandNode = modelNode?.brand
    ? Array.isArray(modelNode.brand)
      ? modelNode.brand[0]
      : modelNode.brand
    : null;

  return {
    brand: brandNode?.name || "",
    model: modelNode?.name || "",
    year: cc.year || null,
    engine: cc.engine || "",
    trim: cc.trim || "",
  };
}

function buildVehicleContext(car: Record<string, any>) {
  const ccDetails = extractCatalogDetails(car.catalogCar);

  const tasks = (car.tasks || []).slice(0, 30).map((t: any) => {
    const checks = (car.maintenanceChecks || []).filter(
      (c: any) => c.taskId === t.id,
    );
    const lastKm =
      checks.length > 0
        ? Math.max(...checks.map((c: any) => Number(c.kmMilestone) || 0))
        : null;
    const freq = Number(t.frequencyKm) || 10000;
    const nextKm = lastKm ? lastKm + freq : freq;
    const overdue = car.currentKm != null && car.currentKm >= nextKm;
    return {
      name: t.name,
      frequencyKm: freq,
      lastKm,
      nextKm,
      overdue,
    };
  });

  const recentServices = (car.history || []).slice(0, 8).map((h: any) => ({
    date: h.date ? new Date(h.date).toLocaleDateString("es-MX") : "—",
    km: Number(h.kmAtService) || 0,
    name: h.customName || "Servicio",
    cost: Number(h.cost) || 0,
    notes: h.notes || "",
  }));

  const recentFuelLogs = (car.fuelLogs || []).slice(0, 8).map((l: any) => ({
    date: l.date ? new Date(l.date).toLocaleDateString("es-MX") : "—",
    km: Number(l.km) || 0,
    liters: Number(l.liters) || 0,
    totalCost: Number(l.totalCost) || 0,
  }));

  let avgFuelEconomy = "";
  if (car.fuelLogs && car.fuelLogs.length > 1) {
    const sortedLogs = [...car.fuelLogs].sort(
      (a: any, b: any) => (a.km || 0) - (b.km || 0),
    );
    const totalKm =
      (sortedLogs[sortedLogs.length - 1].km || 0) - (sortedLogs[0].km || 0);
    const totalLiters = sortedLogs
      .slice(1)
      .reduce((sum: number, l: any) => sum + (Number(l.liters) || 0), 0);
    if (totalLiters > 0 && totalKm > 0) {
      const kml = totalKm / totalLiters;
      avgFuelEconomy = `Consumo promedio calculado: ${kml.toFixed(2)} km/L (basado en ${car.fuelLogs.length} recargas).`;
    }
  }

  const reminders = (car.reminders || []).slice(0, 20).map((r: any) => ({
    title: r.title,
    date: r.date ? new Date(r.date).toLocaleDateString("es-MX") : "—",
    detail: r.detail || "",
  }));

  return {
    brand: car.brand || ccDetails.brand || "",
    model: car.model || ccDetails.model || "",
    year: car.year ?? ccDetails.year ?? null,
    engine: ccDetails.engine || "",
    trim: ccDetails.trim || "",
    color: car.color || "",
    licensePlate: car.licensePlate || "",
    currentKm: car.currentKm ?? null,
    tasks,
    recentServices,
    recentFuelLogs,
    avgFuelEconomy,
    reminders,
  };
}

function buildFallbackSystemPrompt(ctx: ReturnType<typeof buildVehicleContext>) {
  const tasksText = ctx.tasks
    .map(
      (t: any) =>
        `- ${t.name}: cada ${t.frequencyKm.toLocaleString()} km | Último: ${t.lastKm ? `${t.lastKm.toLocaleString()} km` : "Sin registro"} | Próximo: ${t.nextKm.toLocaleString()} km [${t.overdue ? "VENCIDO" : "Al día"}]`,
    )
    .join("\n");

  const servicesText = ctx.recentServices
    .map(
      (s: any) =>
        `- ${s.date} @ ${s.km.toLocaleString()} km: ${s.name} ($${s.cost})${s.notes ? ` (${s.notes})` : ""}`,
    )
    .join("\n");

  const remindersText = ctx.reminders
    .map(
      (r: any) =>
        `- ${r.title} (Vence: ${r.date})${r.detail ? `: ${r.detail}` : ""}`,
    )
    .join("\n");

  return `Eres Fiate AI, un asistente automotriz experto en mecánica y mantenimiento vehicular integrado en Fiate.
Responde en español de forma concisa, práctica y estructurada usando viñetas y negritas. Relaciona tus respuestas con los datos del auto actual y recuerda aclarar que ante fallas críticas deben acudir a un mecánico profesional.

VEHÍCULO ACTUAL:
- Marca/Modelo/Año: ${ctx.brand || "—"} ${ctx.model || "—"} ${ctx.year || "—"}
- Kilometraje actual: ${ctx.currentKm != null ? `${ctx.currentKm.toLocaleString()} km` : "Sin registro"}
- Placas: ${ctx.licensePlate || "—"}

PLAN DE MANTENIMIENTO:
${tasksText || "Sin tareas registradas."}

SERVICIOS RECIENTES:
${servicesText || "Sin servicios registrados."}

COMBUSTIBLE:
${ctx.avgFuelEconomy || "Sin datos suficientes de consumo."}

RECORDATORIOS:
${remindersText || "Sin recordatorios pendientes."}`;
}

export async function sendAssistantMessage(
  message: string,
  history: AssistantHistoryItem[],
): Promise<{ reply?: string; error?: string }> {
  const trimmed = message.trim();
  if (!trimmed) {
    return { error: "Escribe un mensaje para continuar." };
  }
  if (trimmed.length > 4000) {
    return { error: "El mensaje es demasiado largo (máximo 4,000 caracteres)." };
  }

  const data = await getActiveCarData({
    includeTasks: true,
    includeHistory: true,
    includeReminders: true,
    includeChecks: true,
    includeFuelLogs: true,
  });

  if (!data) {
    return { error: "Debes iniciar sesión para usar el asistente." };
  }

  if (data.user.plan !== "PRO") {
    return { error: "PRO_REQUIRED" };
  }

  if (!data.activeCar) {
    return { error: "Primero registra o selecciona un vehículo en tu garaje." };
  }

  const vehicleContext = buildVehicleContext(data.activeCar);
  const systemPrompt = buildFallbackSystemPrompt(vehicleContext);
  const safeHistory = history
    .slice(-20)
    .filter(
      (item) =>
        (item.role === "user" || item.role === "model") &&
        typeof item.text === "string" &&
        item.text.trim().length > 0,
    );

  // 1. Intentar primero con la misma Supabase Edge Function "gemini-chat" de fiate-app
  try {
    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const { data: fnData, error: fnError } = await supabase.functions.invoke<{
      reply?: string;
      error?: string;
    }>("gemini-chat", {
      headers: session?.access_token
        ? { Authorization: `Bearer ${session.access_token}` }
        : undefined,
      body: {
        message: trimmed,
        history: safeHistory,
        vehicleContext,
        systemPrompt,
        locale: "es",
      },
    });

    if (!fnError && fnData?.reply) {
      return { reply: fnData.reply };
    }

    if (fnData?.error === "RATE_LIMITED") {
      return {
        error:
          "Has enviado demasiados mensajes en poco tiempo. Espera un minuto e inténtalo de nuevo.",
      };
    }

    if (fnData?.error === "PRO_REQUIRED") {
      return { error: "PRO_REQUIRED" };
    }
  } catch (err) {
    console.warn("[sendAssistantMessage] Edge function fallback:", err);
  }

  // 2. Fallback directo con GOOGLE_API_KEY si la Edge Function no respondió
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ""
  ).replace(/"/g, "");

  if (!apiKey) {
    return {
      error:
        "No se pudo conectar con Fiate AI en este momento. Intenta de nuevo en unos segundos.",
    };
  }

  try {
    const contents = [
      ...safeHistory.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      })),
      { role: "user", parts: [{ text: trimmed }] },
    ];

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents,
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
        }),
      },
    );

    if (!response.ok) {
      return {
        error:
          "El asistente está temporalmente ocupado. Intenta de nuevo en unos segundos.",
      };
    }

    const resJson = await response.json();
    const parts = resJson.candidates?.[0]?.content?.parts;
    const replyText = parts
      ? parts.map((p: { text?: string }) => p.text ?? "").join("")
      : "";

    if (!replyText) {
      return { error: "No se recibió respuesta del asistente. Intenta de nuevo." };
    }

    return { reply: replyText };
  } catch (error) {
    console.error("[sendAssistantMessage] Gemini fallback error:", error);
    return {
      error: "Ocurrió un error al consultar al asistente. Intenta de nuevo.",
    };
  }
}
