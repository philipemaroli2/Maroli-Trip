import { jsPDF } from "jspdf";
import {
  activityCost,
  budgetTotal,
  currency,
  dayLabel,
  financeTotals,
  getDays,
  paymentRemaining,
} from "@/lib/trip-model";
import type { Activity, TripData } from "@/lib/trip-model";

type Color = [number, number, number];

const TEAL: Color = [15, 107, 100];
const INK: Color = [38, 48, 52];
const MUTED: Color = [110, 120, 122];
const SAND: Color = [247, 244, 237];
const LINE: Color = [221, 215, 203];
const WHITE: Color = [255, 255, 255];
const MARGIN = 16;
const PAGE_W = 210;
const PAGE_H = 297;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TIME_W = 20;
const BODY_X = MARGIN + TIME_W + 4;
const BODY_W = CONTENT_W - TIME_W - 4;

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

class Writer {
  readonly doc = new jsPDF({ unit: "mm", format: "a4" });
  y = MARGIN;

  paint(color: Color): void {
    this.doc.setFillColor(color[0], color[1], color[2]);
  }
  ink(color: Color): void {
    this.doc.setTextColor(color[0], color[1], color[2]);
  }
  stroke(color: Color): void {
    this.doc.setDrawColor(color[0], color[1], color[2]);
  }
  font(size: number, bold = false): void {
    this.doc.setFont("helvetica", bold ? "bold" : "normal");
    this.doc.setFontSize(size);
  }
  lines(text: string, width: number): Array<string> {
    const result: unknown = this.doc.splitTextToSize(text, width);
    return Array.isArray(result)
      ? result.filter((line): line is string => typeof line === "string")
      : [text];
  }
  space(height: number): void {
    if (this.y + height > PAGE_H - 18) {
      this.doc.addPage();
      this.y = MARGIN;
    }
  }
}

function drawCover(w: Writer, data: TripData): void {
  const { trip } = data;
  w.paint(TEAL);
  w.doc.rect(0, 0, PAGE_W, 92, "F");
  w.ink(WHITE);
  w.font(10, true);
  w.doc.text("ROTEIRO DA VIAGEM", MARGIN, 34);
  w.font(34, true);
  const title = trip.destination === "" ? "Nosso roteiro" : trip.destination;
  w.doc.text(w.lines(title, CONTENT_W), MARGIN, 52);
  w.font(13);
  const period = `${dayLabel(trip.start_date, { day: "numeric", month: "long", year: "numeric" })} a ${dayLabel(trip.end_date, { day: "numeric", month: "long", year: "numeric" })}`;
  w.doc.text(period, MARGIN, 70);
  if (trip.travelers.length > 0) {
    w.font(11);
    w.doc.text(trip.travelers.join(" & "), MARGIN, 80);
  }

  const totals = financeTotals(data.expenses);
  const budget = budgetTotal(trip.budgets);
  const cards: Array<[string, string]> = [
    ["Dias de viagem", String(getDays(trip.start_date, trip.end_date).length)],
    ["Atividades", String(data.activities.length)],
    ["Previsto", currency(totals.planned)],
    ["Já pago", currency(totals.actual)],
  ];
  if (budget > 0) {
    cards.push(["Orçamento", currency(budget)]);
  }
  const cardW = (CONTENT_W - 6) / 2;
  cards.forEach(([label, value], index) => {
    const x = MARGIN + (index % 2) * (cardW + 6);
    const y = 108 + Math.floor(index / 2) * 30;
    w.paint(SAND);
    w.stroke(LINE);
    w.doc.roundedRect(x, y, cardW, 24, 3, 3, "FD");
    w.ink(MUTED);
    w.font(9);
    w.doc.text(label.toUpperCase(), x + 6, y + 9);
    w.ink(TEAL);
    w.font(16, true);
    w.doc.text(value, x + 6, y + 19);
  });
  w.ink(MUTED);
  w.font(9);
  w.doc.text(
    `Gerado em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "America/Bahia" }).format(new Date())}`,
    MARGIN,
    PAGE_H - 16,
  );
  w.doc.addPage();
  w.y = MARGIN;
}

function drawDayHeader(w: Writer, day: string, index: number, total: number): void {
  w.space(40);
  w.paint(TEAL);
  w.doc.roundedRect(MARGIN, w.y, CONTENT_W, 14, 3, 3, "F");
  w.ink(WHITE);
  w.font(9, true);
  w.doc.text(`DIA ${index + 1}`, MARGIN + 5, w.y + 9);
  w.font(12, true);
  w.doc.text(
    capitalize(dayLabel(day, { weekday: "long", day: "numeric", month: "long" })),
    MARGIN + 24,
    w.y + 9,
  );
  if (total > 0) {
    w.font(10);
    w.doc.text(currency(total), PAGE_W - MARGIN - 5, w.y + 9, { align: "right" });
  }
  w.y += 20;
}

function activityDetails(activity: Activity, data: TripData): Array<string> {
  const rows: Array<string> = [];
  if (activity.location !== "") {
    rows.push(`Local: ${activity.location}`);
  }
  if (activity.reservation_required) {
    const note = activity.reservation_note === "" ? "" : ` - ${activity.reservation_note}`;
    rows.push(`Reserva: ${activity.reservation_status}${note}`);
  }
  const cost = activityCost(activity, data.expenses);
  const linked = data.expenses.filter((expense) => expense.activity_id === activity.id);
  if (linked.length > 0) {
    const paid = linked.reduce((sum, expense) => sum + expense.actual, 0);
    const missing = linked.reduce((sum, expense) => sum + paymentRemaining(expense), 0);
    rows.push(
      `Custo: ${currency(cost)}  |  Pago: ${currency(paid)}  |  Falta pagar: ${currency(missing)}`,
    );
  } else if (cost > 0) {
    rows.push(`Custo estimado: ${currency(cost)}`);
  }
  if (activity.menu_url !== "") {
    rows.push(`Cardápio: ${activity.menu_url}`);
  }
  if (activity.notes !== "") {
    rows.push(`Obs.: ${activity.notes}`);
  }
  if (activity.checklist.length > 0) {
    rows.push(`Levar: ${activity.checklist.map((item) => item.title).join(", ")}`);
  }
  return rows;
}

function drawActivity(w: Writer, activity: Activity, data: TripData): void {
  const titleLines = w.lines(activity.title, BODY_W - 8);
  const details = activityDetails(activity, data).flatMap((row) => {
    w.font(9);
    return w.lines(row, BODY_W - 8);
  });
  const height = 9 + titleLines.length * 5.5 + details.length * 4.4 + 4;
  w.space(height + 4);

  w.ink(TEAL);
  w.font(11, true);
  w.doc.text(activity.start_time, MARGIN, w.y + 7);
  if (activity.end_time !== "") {
    w.ink(MUTED);
    w.font(9);
    w.doc.text(activity.end_time, MARGIN, w.y + 12);
  }

  w.paint(activity.completed ? SAND : WHITE);
  w.stroke(LINE);
  w.doc.roundedRect(BODY_X, w.y, BODY_W, height, 3, 3, "FD");
  w.paint(TEAL);
  w.doc.roundedRect(BODY_X, w.y, 1.6, height, 0.8, 0.8, "F");

  let cursor = w.y + 6;
  w.ink(MUTED);
  w.font(7.5, true);
  w.doc.text(activity.category.toUpperCase(), BODY_X + 5, cursor);
  cursor += 5;
  w.ink(INK);
  w.font(11, true);
  w.doc.text(titleLines, BODY_X + 5, cursor);
  cursor += titleLines.length * 5.5 - 1;
  w.ink(MUTED);
  w.font(9);
  for (const row of details) {
    w.doc.text(row, BODY_X + 5, cursor);
    cursor += 4.4;
  }
  w.y += height + 4;
}

function drawFooter(w: Writer): void {
  const pages = w.doc.getNumberOfPages();
  for (let page = 2; page <= pages; page += 1) {
    w.doc.setPage(page);
    w.stroke(LINE);
    w.doc.line(MARGIN, PAGE_H - 12, PAGE_W - MARGIN, PAGE_H - 12);
    w.ink(MUTED);
    w.font(8);
    w.doc.text("Maroli Trip", MARGIN, PAGE_H - 7);
    w.doc.text(`Página ${page - 1} de ${pages - 1}`, PAGE_W - MARGIN, PAGE_H - 7, {
      align: "right",
    });
  }
}

export function buildItineraryPdf(data: TripData): jsPDF {
  const w = new Writer();
  drawCover(w, data);
  const days = getDays(data.trip.start_date, data.trip.end_date);
  days.forEach((day, index) => {
    const activities = data.activities
      .filter((activity) => activity.day === day)
      .toSorted((a, b) => a.start_time.localeCompare(b.start_time));
    const total = data.expenses
      .filter((expense) => expense.day === day)
      .reduce((sum, expense) => sum + expense.planned, 0);
    drawDayHeader(w, day, index, total);
    if (activities.length === 0) {
      w.ink(MUTED);
      w.font(10);
      w.doc.text("Nenhuma atividade planejada para este dia.", MARGIN, w.y + 2);
      w.y += 12;
    }
    for (const activity of activities) {
      drawActivity(w, activity, data);
    }
    w.y += 4;
  });
  drawFooter(w);
  return w.doc;
}

export function downloadItineraryPdf(data: TripData): void {
  buildItineraryPdf(data).save("roteiro-viagem.pdf");
}
