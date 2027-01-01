export interface ServiceCategory {
  name: "Motor" | "Frenos" | "Llantas" | "General" | "Otros";
  keywords: readonly string[];
  color: string;
}

export const SPECIFIC_CATEGORIES: readonly ServiceCategory[] = [
  {
    name: "Motor",
    keywords: [
      "aceite",
      "filtro",
      "bujia",
      "anticongelante",
      "motor",
      "afinacion",
      "banda",
      "correa",
      "radiador",
      "refrigerante",
      "fluido",
      "transmision",
    ],
    color: "bg-orange-500",
  },
  {
    name: "Frenos",
    keywords: ["freno", "balata", "disco", "pastilla", "caliper"],
    color: "bg-rose-500",
  },
  {
    name: "Llantas",
    keywords: [
      "llanta",
      "neumatico",
      "rotacion",
      "alineacion",
      "balanceo",
      "rin",
      "suspension",
      "amortiguador",
    ],
    color: "bg-emerald-500",
  },
];

export const GENERAL_CATEGORY: ServiceCategory = {
  name: "General",
  keywords: ["mantenimiento general", "servicio general", "servicio completo"],
  color: "bg-sky-500",
};

export const OTHER_CATEGORY: ServiceCategory = {
  name: "Otros",
  keywords: [],
  color: "bg-zinc-500",
};

export const CATEGORIES: readonly ServiceCategory[] = [
  ...SPECIFIC_CATEGORIES,
  GENERAL_CATEGORY,
  OTHER_CATEGORY,
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Clasificación única por registro:
 * - 1 categoría específica -> va 100% a esa categoría.
 * - 2+ categorías específicas (servicio combinado) -> va a "General" para no duplicar gastos.
 * - 0 coincidencias -> "General" si lo indica explícitamente, o "Otros".
 */
export function getServiceCategory(name: string | null | undefined): ServiceCategory {
  const normalized = normalizeText(name || "");

  const matchedSpecific = SPECIFIC_CATEGORIES.filter((cat) =>
    cat.keywords.some((kw) => normalized.includes(kw)),
  );

  if (matchedSpecific.length >= 2) {
    return GENERAL_CATEGORY;
  }
  if (matchedSpecific.length === 1) {
    return matchedSpecific[0];
  }
  if (GENERAL_CATEGORY.keywords.some((kw) => normalized.includes(kw))) {
    return GENERAL_CATEGORY;
  }
  return OTHER_CATEGORY;
}

export interface ServiceExpenseItem {
  customName: string | null;
  cost: number | null;
}

export function getExpenseBreakdown(history: ServiceExpenseItem[]) {
  return CATEGORIES.map((cat) => {
    const total = history
      .filter((item) => getServiceCategory(item.customName).name === cat.name)
      .reduce((sum, item) => sum + (item.cost || 0), 0);
    return { ...cat, total };
  }).filter((c) => c.total > 0);
}
