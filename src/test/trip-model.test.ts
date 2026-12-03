import { describe, expect, it } from "vitest";
import {
  activityLocationUrl,
  chosenTotal,
  financeTotals,
  getDays,
  tripSchema,
  expenseSchema,
} from "@/lib/trip-model";

describe("Trip rules", () => {
  it("generates all six days from 17/12/2026 through 22/12/2026", () => {
    expect(getDays("2026-12-17", "2026-12-22")).toEqual([
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
      "2026-12-21",
      "2026-12-22",
    ]);
  });
  it("sums only chosen menu items", () => {
    expect(
      chosenTotal([
        { id: "1", name: "Massa", price: 160, note: "", chosen: true },
        { id: "2", name: "Vinho", price: 70, note: "", chosen: true },
        { id: "3", name: "Sobremesa", price: 38, note: "", chosen: false },
      ]),
    ).toBe(230);
  });
  it("compares planned and actual amounts including overspending", () => {
    const expense = expenseSchema.parse({
      id: "1",
      trip_id: "arraial",
      revision: 0,
      activity_id: null,
      description: "Jantar",
      category: "Alimentação",
      day: "2026-12-18",
      planned: 230,
      actual: 250,
      paid: true,
    });
    expect(financeTotals([expense])).toEqual({ planned: 230, actual: 250, balance: -20 });
  });
  it("keeps dates editable after starting the trip", () => {
    expect(
      tripSchema.parse({
        id: "arraial",
        start_date: "2026-12-16",
        end_date: "2026-12-23",
        started: true,
        revision: 1,
      }).end_date,
    ).toBe("2026-12-23");
  });
  it("uses the exact location link when one is provided", () => {
    const exactLink = "https://maps.google.com/?q=-16.484,-39.065";
    expect(activityLocationUrl({ location: "Villa Sunset", location_url: exactLink })).toBe(
      exactLink,
    );
  });
  it("falls back to a location search when no link is provided", () => {
    expect(activityLocationUrl({ location: "Praia de Mucugê", location_url: "" })).toBe(
      "https://www.google.com/maps/search/?api=1&query=Praia%20de%20Mucug%C3%AA",
    );
  });
});
