import { describe, expect, it } from "vitest";
import { z } from "zod";
import planning from "../../db/trip-planning.json";
import {
  activitySchema,
  budgetTotal,
  expenseSchema,
  financeTotals,
  packingSchema,
  tripSchema,
} from "@/lib/trip-model";

const trip = tripSchema.parse(planning.trip);
const activities = z.array(activitySchema).parse(planning.activities);
const expenses = z.array(expenseSchema).parse(planning.expenses);
const packing = z.array(packingSchema).parse(planning.packing);

describe("Complete trip planning", () => {
  it("keeps both travelers", () => {
    expect(trip.travelers).toEqual(["Philipe", "Núbia"]);
  });
  it.each([
    ["2026-12-17", 4],
    ["2026-12-18", 5],
    ["2026-12-19", 4],
    ["2026-12-20", 5],
    ["2026-12-21", 3],
    ["2026-12-22", 2],
  ])("includes all activities on %s", (day, count) => {
    expect(activities.filter((activity) => activity.day === day)).toHaveLength(count);
  });
  it("uses unique stable identifiers for every imported record", () => {
    expect(new Set(activities.map((row) => row.id)).size).toBe(23);
    expect(new Set(expenses.map((row) => row.id)).size).toBe(24);
    expect(new Set(packing.map((row) => row.id)).size).toBe(25);
  });
  it.each([
    ["Transporte", 2965],
    ["Hospedagem", 1308.75],
    ["Alimentação", 2000],
    ["Passeios", 1000],
    ["Compras", 250],
    ["Outros", 100],
  ])("keeps the %s budget", (category, value) => {
    expect(trip.budgets[category]).toBe(value);
  });
  it("keeps the total budget at 7623.75", () => {
    expect(budgetTotal(trip.budgets)).toBe(7623.75);
  });
  it("keeps the total planned at 5923.75", () => {
    expect(financeTotals(expenses).planned).toBe(5923.75);
  });
  it("keeps the actual total at 3259.75", () => {
    expect(financeTotals(expenses).actual).toBe(3259.75);
  });
  it("keeps only the car rental and lodging as paid", () => {
    expect(
      expenses
        .filter((expense) => expense.paid)
        .map((expense) => expense.id)
        .toSorted(),
    ).toEqual(["plan-exp-20261217-01", "plan-exp-20261217-02"]);
  });
  it("records the paid Localiza amount separately from pending fuel", () => {
    expect(expenses.find((expense) => expense.id === "plan-exp-20261217-01")?.actual).toBe(1951);
    expect(expenses.find((expense) => expense.id === "plan-exp-fuel")?.planned).toBe(1014);
    expect(expenses.find((expense) => expense.id === "plan-exp-fuel")?.actual).toBe(0);
  });
  it("does not invent the unspecified partial quadricycle payment", () => {
    expect(expenses.find((expense) => expense.id === "plan-exp-20261219-02")?.actual).toBe(0);
  });
  it("uses the confirmed La Plage estimate of 350", () => {
    expect(expenses.find((expense) => expense.id === "plan-exp-20261221-02")?.planned).toBe(350);
  });
  it("keeps five breakfasts at 50 each", () => {
    const breakfasts = expenses.filter((expense) =>
      [
        "plan-exp-20261218-01",
        "plan-exp-20261219-01",
        "plan-exp-20261220-01",
        "plan-exp-20261221-01",
        "plan-exp-20261222-01",
      ].includes(expense.id),
    );
    expect(breakfasts).toHaveLength(5);
    expect(breakfasts.map((expense) => expense.planned)).toEqual([50, 50, 50, 50, 50]);
  });
  it("keeps the La Plage reservation confirmed", () => {
    expect(
      activities.find((activity) => activity.id === "plan-20261221-02")?.reservation_status,
    ).toBe("Confirmado");
  });
  it("keeps Santo Porco pending", () => {
    expect(
      activities.find((activity) => activity.id === "plan-20261218-05")?.reservation_status,
    ).toBe("Pendente");
  });
  it("preserves the nine completed checklist items", () => {
    expect(packing.filter((item) => item.checked).map((item) => item.id)).toEqual([
      "plan-check-01",
      "plan-check-02",
      "plan-check-03",
      "plan-check-05",
      "plan-check-06",
      "plan-check-18",
      "plan-check-19",
      "plan-check-20",
      "plan-check-21",
    ]);
  });
  it.each([
    ["plan-check-01", "Núbia", "2026-12-05"],
    ["plan-check-02", "Philipe", "2026-12-12"],
    ["plan-check-12", "Núbia", "2026-12-16"],
    ["plan-check-14", "Philipe", "2026-12-17"],
    ["plan-check-15", "Philipe", "2026-12-10"],
    ["plan-check-16", "Núbia", "2026-12-14"],
    ["plan-check-20", "Núbia", "2026-12-02"],
  ])("preserves the responsibility and deadline for %s", (id, responsible, deadline) => {
    const item = packing.find((row) => row.id === id);
    expect(item?.responsible).toBe(responsible);
    expect(item?.deadline).toBe(deadline);
  });
});
