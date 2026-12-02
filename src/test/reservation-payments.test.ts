import { describe, expect, it } from "vitest";
import { paymentRemaining, paymentStatus } from "@/lib/trip-model";

describe("Reservation advance payments", () => {
  it("deducts a 200 advance from an 800 reservation", () => {
    expect(paymentRemaining({ planned: 800, actual: 200 })).toBe(600);
  });
  it("keeps a partially paid reservation pending", () => {
    expect(paymentStatus({ planned: 800, actual: 200, paid: false })).toBe("Parcialmente pago");
  });
  it("has no remaining balance after full payment", () => {
    expect(paymentRemaining({ planned: 800, actual: 800 })).toBe(0);
    expect(paymentStatus({ planned: 800, actual: 800, paid: false })).toBe("Pago");
  });
  it("does not show a negative balance for an overpayment", () => {
    expect(paymentRemaining({ planned: 350, actual: 360 })).toBe(0);
  });
  it("keeps unpaid reservations entirely pending", () => {
    expect(paymentRemaining({ planned: 350, actual: 0 })).toBe(350);
    expect(paymentStatus({ planned: 350, actual: 0, paid: false })).toBe("Pendente");
  });
  it("rounds the remaining amount to cents", () => {
    expect(paymentRemaining({ planned: 315.15, actual: 100.1 })).toBe(215.05);
  });
});
