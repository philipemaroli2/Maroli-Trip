import { describe, expect, it } from "vitest";
import { activityCost, activityExpense, blankActivity, blankExpense } from "@/lib/trip-model";

describe("Activity cost linked to finance", () => {
  const activity = { ...blankActivity("2026-12-10"), title: "Café", estimated_cost: 49.99 };
  it("uses the estimate while nothing is linked", () => {
    expect(activityCost(activity, [])).toBe(49.99);
  });
  it("uses the sum of linked expenses and ignores manual ones", () => {
    const linked = [activityExpense(activity, 300), activityExpense(activity, 200)];
    const manual = { ...blankExpense(), planned: 1000 };
    expect(activityCost(activity, [...linked, manual])).toBe(500);
  });
  it("creates the finance entry linked to the activity day", () => {
    const row = activityExpense(activity, 49.99);
    expect(row.activity_id).toBe(activity.id);
    expect(row.day).toBe("2026-12-10");
    expect(row.planned).toBe(49.99);
  });
});
