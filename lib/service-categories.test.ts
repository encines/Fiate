import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getServiceCategory,
  getExpenseBreakdown,
} from "./service-categories";

describe("getServiceCategory", () => {
  it("clasifica servicios de una sola categoría correctamente (incluyendo acentos)", () => {
    assert.equal(getServiceCategory("Cambio de Aceite y filtro").name, "Motor");
    assert.equal(getServiceCategory("Afinación mayor y bujías").name, "Motor");
    assert.equal(getServiceCategory("Cambio de balatas y discos").name, "Frenos");
    assert.equal(getServiceCategory("Rotación de Llantas y alineación").name, "Llantas");
  });

  it("clasifica servicios que combinan 2 o más categorías como General", () => {
    assert.equal(
      getServiceCategory("Rotación de Llantas, Cambio de Frenos, Cambio de Aceite").name,
      "General",
    );
    assert.equal(
      getServiceCategory("Cambio de Aceite, Rotación de Llantas").name,
      "General",
    );
  });

  it("clasifica menciones explícitas de mantenimiento general como General", () => {
    assert.equal(getServiceCategory("Mantenimiento general 50,000 km").name, "General");
    assert.equal(getServiceCategory("Servicio completo de agencia").name, "General");
  });

  it("clasifica servicios sin coincidencia o vacíos como Otros", () => {
    assert.equal(getServiceCategory("Revisión de batería").name, "Otros");
    assert.equal(getServiceCategory("Lavado de vestiduras").name, "Otros");
    assert.equal(getServiceCategory("").name, "Otros");
    assert.equal(getServiceCategory(null).name, "Otros");
  });
});

describe("getExpenseBreakdown", () => {
  it("nunca duplica costos: la suma de categorías siempre iguala el total real", () => {
    const history = [
      { customName: "Cambio de Aceite", cost: 1200 },
      { customName: "Cambio de Frenos", cost: 2500 },
      { customName: "Rotación de Llantas", cost: 600 },
      {
        customName: "Cambio de Aceite, Rotación de Llantas, Cambio de Frenos",
        cost: 5000,
      },
      { customName: "Revisión de Batería", cost: 400 },
      { customName: "Servicio sin costo", cost: 0 },
    ];

    const breakdown = getExpenseBreakdown(history);
    const totalFromBreakdown = breakdown.reduce((sum, cat) => sum + cat.total, 0);
    const expectedTotal = history.reduce((sum, item) => sum + (item.cost || 0), 0);

    assert.equal(totalFromBreakdown, expectedTotal);
    assert.equal(breakdown.find((c) => c.name === "Motor")?.total, 1200);
    assert.equal(breakdown.find((c) => c.name === "Frenos")?.total, 2500);
    assert.equal(breakdown.find((c) => c.name === "Llantas")?.total, 600);
    assert.equal(breakdown.find((c) => c.name === "General")?.total, 5000);
    assert.equal(breakdown.find((c) => c.name === "Otros")?.total, 400);
  });

  it("omite categorías con total 0", () => {
    const breakdown = getExpenseBreakdown([
      { customName: "Cambio de Aceite", cost: 900 },
    ]);
    assert.equal(breakdown.length, 1);
    assert.equal(breakdown[0].name, "Motor");
  });
});
