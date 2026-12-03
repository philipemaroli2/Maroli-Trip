import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/u);
const money = z.number().min(0).max(10_000_000);
const base = {
  id: z.string().min(1).max(100),
  revision: z.number().int().min(0),
  trip_id: z.literal("arraial"),
};
export const activityCategories = [
  "Passeio",
  "Praia",
  "Restaurante / Alimentação",
  "Deslocamento",
  "Transporte",
  "Hospedagem",
  "Outro",
];
export const expenseCategories = [
  "Alimentação",
  "Passeios",
  "Transporte",
  "Hospedagem",
  "Compras",
  "Outros",
];
export const packingCategories = [
  "Documentos",
  "Reservas",
  "Finanças",
  "Saúde",
  "Tecnologia",
  "Bagagem",
  "Dia da viagem",
  "Roupas de Praia",
  "Eletrônicos",
  "Farmácia",
];
export const checkSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(300),
  checked: z.boolean(),
});
export const menuSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(300),
  price: money,
  note: z.string().max(1000),
  chosen: z.boolean(),
});
export const activitySchema = z.object({
  ...base,
  day: date,
  title: z.string().min(1).max(300),
  category: z.string().min(1),
  start_time: z.string(),
  end_time: z.string(),
  location: z.string().max(1000),
  location_url: z
    .string()
    .max(2000)
    .default("")
    .refine(
      (value) => value === "" || /^https?:\/\//u.test(value),
      "Use um link https:// ou http://",
    ),
  reservation_required: z.boolean(),
  reservation_status: z.string(),
  reservation_note: z.string().max(3000),
  notes: z.string().max(10_000),
  menu_url: z
    .string()
    .max(2000)
    .refine(
      (value) => value === "" || /^https?:\/\//u.test(value),
      "Use um link https:// ou http://",
    ),
  menu: z.array(menuSchema).max(200),
  checklist: z.array(checkSchema).max(200),
  completed: z.boolean(),
  estimated_cost: money.default(0),
});
export const expenseSchema = z.object({
  ...base,
  activity_id: z.string().nullable(),
  description: z.string().min(1).max(300),
  category: z.string().min(1),
  day: z.string(),
  planned: money,
  actual: money,
  paid: z.boolean(),
  notes: z.string().max(10_000).default(""),
});
export const packingSchema = z.object({
  ...base,
  title: z.string().min(1).max(300),
  category: z.string().min(1),
  checked: z.boolean(),
  responsible: z.string().max(300).default(""),
  deadline: z.union([date, z.literal("")]).default(""),
  notes: z.string().max(3000).default(""),
});
export const tripSchema = z
  .object({
    id: z.literal("arraial"),
    start_date: date,
    end_date: date,
    started: z.boolean(),
    revision: z.number().int().min(0),
    title: z.string().max(300).default(""),
    destination: z.string().max(300).default(""),
    travelers: z.array(z.string().min(1).max(300)).max(20).default([]),
    budgets: z.record(z.string().min(1).max(100), money).default({}),
  })
  .refine(
    (value) =>
      value.end_date >= value.start_date && getDays(value.start_date, value.end_date).length <= 60,
    "Escolha um período válido de até 60 dias.",
  );
export const saveSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("activity"), row: activitySchema }),
  z.object({ kind: z.literal("expense"), row: expenseSchema }),
  z.object({ kind: z.literal("packing"), row: packingSchema }),
  z.object({ kind: z.literal("trip"), row: tripSchema }),
]);
export type Activity = z.infer<typeof activitySchema>;
export type Expense = z.infer<typeof expenseSchema>;
export type PackingItem = z.infer<typeof packingSchema>;
export type Trip = z.infer<typeof tripSchema>;
export type SaveInput = z.infer<typeof saveSchema>;
export interface TripData {
  trip: Trip;
  activities: Array<Activity>;
  expenses: Array<Expense>;
  packing: Array<PackingItem>;
}

export function getDays(start: string, end: string): Array<string> {
  const result: Array<string> = [];
  const startTime = new Date(`${start}T12:00:00Z`).getTime();
  const last = new Date(`${end}T12:00:00Z`).getTime();
  const count = Math.min(Math.floor((last - startTime) / 86_400_000) + 1, 61);
  for (let index = 0; index < count; index += 1) {
    result.push(new Date(startTime + index * 86_400_000).toISOString().slice(0, 10));
  }
  return result;
}
export function chosenTotal(menu: Activity["menu"]): number {
  return (
    Math.round(
      menu.filter((item) => item.chosen).reduce((sum, item) => sum + item.price, 0) * 100,
    ) / 100
  );
}
export interface FinanceTotals {
  planned: number;
  actual: number;
  balance: number;
}
export function financeTotals(expenses: Array<Expense>): FinanceTotals {
  const planned = expenses.reduce((sum, item) => sum + item.planned, 0);
  const actual = expenses.reduce((sum, item) => sum + item.actual, 0);
  return { planned, actual, balance: planned - actual };
}
export function budgetTotal(budgets: Trip["budgets"]): number {
  return Math.round(Object.values(budgets).reduce((sum, value) => sum + value, 0) * 100) / 100;
}
export function paymentRemaining(expense: Pick<Expense, "planned" | "actual">): number {
  return Math.max(0, Math.round((expense.planned - expense.actual) * 100) / 100);
}
export function paymentStatus(expense: Pick<Expense, "planned" | "actual" | "paid">): string {
  if (expense.actual > 0 && paymentRemaining(expense) === 0) {
    return "Pago";
  }
  if (expense.actual > 0) {
    return "Parcialmente pago";
  }
  return expense.paid ? "Pago" : "Pendente";
}
export function activityLocationUrl(activity: Pick<Activity, "location" | "location_url">): string {
  if (activity.location_url !== "") {
    return activity.location_url;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.location)}`;
}
export function currency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}
export function dayLabel(day: string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("pt-BR", {
    ...(options ?? { day: "numeric", month: "long" }),
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}
export function todayInBahia(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bahia",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
export function blankActivity(day: string): Activity {
  return {
    id: crypto.randomUUID(),
    trip_id: "arraial",
    revision: 0,
    day,
    title: "",
    category: "Passeio",
    start_time: "09:00",
    end_time: "10:00",
    location: "",
    location_url: "",
    reservation_required: false,
    reservation_status: "Não precisa",
    reservation_note: "",
    notes: "",
    menu_url: "",
    menu: [],
    checklist: [],
    completed: false,
    estimated_cost: 0,
  };
}
export function blankExpense(day = ""): Expense {
  return {
    id: crypto.randomUUID(),
    trip_id: "arraial",
    revision: 0,
    activity_id: null,
    description: "",
    category: "Alimentação",
    day,
    planned: 0,
    actual: 0,
    paid: false,
    notes: "",
  };
}
export function expenseCategoryFor(activityCategory: string): string {
  if (activityCategory === "Restaurante / Alimentação") {
    return "Alimentação";
  }
  if (activityCategory === "Passeio" || activityCategory === "Praia") {
    return "Passeios";
  }
  if (activityCategory === "Deslocamento" || activityCategory === "Transporte") {
    return "Transporte";
  }
  return activityCategory === "Hospedagem" ? "Hospedagem" : "Outros";
}
export function linkedPlanned(activityId: string, expenses: Array<Expense>): number {
  return (
    Math.round(
      expenses
        .filter((item) => item.activity_id === activityId)
        .reduce((sum, item) => sum + item.planned, 0) * 100,
    ) / 100
  );
}
export function activityCost(activity: Activity, expenses: Array<Expense>): number {
  return expenses.some((item) => item.activity_id === activity.id)
    ? linkedPlanned(activity.id, expenses)
    : activity.estimated_cost;
}
export function activityExpense(activity: Activity, planned: number): Expense {
  return {
    ...blankExpense(activity.day),
    activity_id: activity.id,
    description:
      activity.location === "" ? activity.title : `${activity.title} — ${activity.location}`,
    category: expenseCategoryFor(activity.category),
    planned,
  };
}
