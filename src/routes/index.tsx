import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCheck,
  CircleCheck,
  Copy,
  FileDown,
  Clock3,
  ExternalLink,
  Heart,
  LockKeyhole,
  MapPin,
  Navigation,
  Palmtree,
  Pencil,
  Play,
  Plus,
  Search,
  Settings2,
  Sun,
  Utensils,
  Wallet,
  Waves,
  Luggage,
  RefreshCw,
  BedDouble,
  Car,
  Compass,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ActivityEditor,
  ExpenseEditor,
  PackingEditor,
  SettingsEditor,
} from "@/components/trip/editors";
import { getTrip, unlockTrip, lockTrip, saveRecord, deleteRecord } from "@/lib/trip.functions";
import {
  activityLocationUrl,
  blankActivity,
  blankExpense,
  currency,
  dayLabel,
  getDays,
  activityCost,
  activityExpense,
  linkedPlanned,
  financeTotals,
  budgetTotal,
  paymentRemaining,
  paymentStatus,
  todayInBahia,
  expenseCategories,
  packingCategories,
} from "@/lib/trip-model";
import type { Activity, Expense, PackingItem, SaveInput, TripData } from "@/lib/trip-model";
import coast from "@/assets/arraial-coast.jpg.asset.json";

const tripQuery = queryOptions({
  queryKey: ["trip"],
  queryFn: () => getTrip(),
  refetchInterval: (query) => (query.state.data === null ? false : 3000),
  refetchIntervalInBackground: false,
  staleTime: 1000,
});
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(tripQuery),
  head: () => ({
    meta: [
      { title: "Viagem Arraial d’Ajuda | Nosso roteiro" },
      {
        name: "description",
        content:
          "Um espaço privado para planejar a viagem, organizar o roteiro e acompanhar os gastos a dois.",
      },
      { property: "og:title", content: "Viagem Arraial d’Ajuda" },
      { property: "og:description", content: "Nosso roteiro, nossas escolhas e novas memórias." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
type Tab = "itinerary" | "finance" | "packing";
type Editor =
  | { kind: "activity"; row: Activity }
  | { kind: "expense"; row: Expense }
  | { kind: "packing"; row: PackingItem }
  | { kind: "settings" }
  | null;
function duplicateActivity(activity: Activity, expenses: Array<Expense>): Activity {
  return {
    ...activity,
    id: crypto.randomUUID(),
    revision: 0,
    title: `${activity.title} (cópia)`,
    completed: false,
    estimated_cost: activityCost(activity, expenses),
    checklist: activity.checklist.map((item) => ({
      ...item,
      id: crypto.randomUUID(),
      checked: false,
    })),
    menu: activity.menu.map((item) => ({ ...item, id: crypto.randomUUID() })),
  };
}
function normalizeSearch(value: string): string {
  return value.normalize("NFD").replaceAll(/\p{M}/gu, "").toLowerCase();
}
interface ActivityPlan {
  activity: Activity;
  writes: Array<Expense>;
}
function planActivitySave(activity: Activity, expenses: Array<Expense>): ActivityPlan {
  const linked = expenses.filter((item) => item.activity_id === activity.id);
  const fixed = linked.length > 1;
  if (fixed) {
    return {
      activity: { ...activity, estimated_cost: linkedPlanned(activity.id, expenses) },
      writes: linked.flatMap((item) =>
        item.day === activity.day ? [] : [{ ...item, day: activity.day }],
      ),
    };
  }
  const [only] = linked;
  if (only === undefined) {
    return {
      activity,
      writes:
        activity.estimated_cost > 0 ? [activityExpense(activity, activity.estimated_cost)] : [],
    };
  }
  const planned = activity.estimated_cost;
  const same = planned === only.planned && activity.day === only.day;
  return {
    activity,
    writes: same
      ? []
      : [{ ...only, planned, day: activity.day, paid: only.actual > 0 && only.actual >= planned }],
  };
}
function Index(): ReactElement {
  const { data } = useSuspenseQuery(tripQuery);
  return (
    <>
      <Toaster position="top-center" richColors />
      {data === null ? <Access /> : <Dashboard data={data} />}
    </>
  );
}
function Access(): ReactElement {
  const [code, setCode] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const unlock = useServerFn(unlockTrip);
  const client = useQueryClient();
  async function submit(): Promise<void> {
    setBusy(true);
    setError("");
    try {
      const result = await unlock({ data: { code, remember } });
      if (result.ok) {
        const trip = await client.fetchQuery({ ...tripQuery, staleTime: 0 });
        if (trip === null) {
          setError("O navegador não manteve o acesso. Atualize a página e tente novamente.");
        } else {
          setCode("");
        }
      } else {
        setError(result.message);
      }
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="access-page">
      <img className="access-image" src={coast.url} alt="Mar turquesa e praia de Arraial d’Ajuda" />
      <div className="access-shade" />
      <div className="access-brand">
        <Waves />
        <span>VIAGEM A DOIS</span>
      </div>
      <section className="access-content">
        <span className="eyebrow">BAHIA · BRASIL</span>
        <h1>Arraial d’Ajuda</h1>
        <p>
          Novos lugares.
          <br />
          Mais memórias com você.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
          className="access-form"
        >
          <label htmlFor="access-code">Nosso código de acesso</label>
          <div className="access-input">
            <LockKeyhole />
            <Input
              id="access-code"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              placeholder="Digite o código"
              required
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
              }}
            />
          </div>
          <label className="check-line">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => {
                setRemember(event.target.checked);
              }}
            />
            Lembrar neste aparelho
          </label>
          {error !== "" && (
            <p className="access-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={busy}>
            {" "}
            {busy ? "Entrando…" : "Entrar na nossa viagem"}
            <ArrowRight />
          </Button>
        </form>
        <span className="access-footer">
          <Heart /> Um destino, nós dois.
        </span>
      </section>
      <span className="photo-credit">UMA PAUSA À BEIRA-MAR</span>
    </main>
  );
}
function CategoryIcon({ category }: { category: string }): ReactElement {
  if (category === "Praia") {
    return <Sun />;
  }
  if (category === "Restaurante / Alimentação") {
    return <Utensils />;
  }
  if (category === "Hospedagem") {
    return <BedDouble />;
  }
  if (category === "Deslocamento" || category === "Transporte") {
    return <Car />;
  }
  return <Compass />;
}
function Dashboard({ data }: { data: TripData }): ReactElement {
  const [tab, setTab] = useState<Tab>("itinerary");
  const [selected, setSelected] = useState(data.trip.start_date);
  const [editor, setEditor] = useState<Editor>(null);
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState("Todas");
  const [status, setStatus] = useState("Todos");
  const [query, setQuery] = useState("");
  const [today, setToday] = useState("");
  const client = useQueryClient();
  const saveFn = useServerFn(saveRecord);
  const deleteFn = useServerFn(deleteRecord);
  const lockFn = useServerFn(lockTrip);
  const days = getDays(data.trip.start_date, data.trip.end_date);
  const day = days.includes(selected) ? selected : data.trip.start_date;
  useEffect(() => {
    const current = todayInBahia();
    setToday(current);
    if (data.trip.started && getDays(data.trip.start_date, data.trip.end_date).includes(current)) {
      setSelected(current);
    }
  }, [data.trip.started, data.trip.start_date, data.trip.end_date]);
  async function save(input: SaveInput): Promise<boolean> {
    setBusy(true);
    await client.cancelQueries({ queryKey: ["trip"] });
    const previous = client.getQueryData<TripData | null>(["trip"]);
    if (previous !== undefined && previous !== null) {
      const next = { ...input.row, revision: input.row.revision + 1 };
      if (input.kind === "activity") {
        const row = { ...input.row, revision: next.revision };
        client.setQueryData(["trip"], {
          ...previous,
          activities: [...previous.activities.filter((item) => item.id !== row.id), row],
        });
      }
      if (input.kind === "expense") {
        const row = { ...input.row, revision: next.revision };
        client.setQueryData(["trip"], {
          ...previous,
          expenses: [...previous.expenses.filter((item) => item.id !== row.id), row],
        });
      }
      if (input.kind === "packing") {
        const row = { ...input.row, revision: next.revision };
        client.setQueryData(["trip"], {
          ...previous,
          packing: [...previous.packing.filter((item) => item.id !== row.id), row],
        });
      }
      if (input.kind === "trip") {
        client.setQueryData(["trip"], {
          ...previous,
          trip: { ...input.row, revision: next.revision },
        });
      }
    }
    try {
      if (input.kind === "activity" && previous !== undefined && previous !== null) {
        const plan = planActivitySave(input.row, previous.expenses);
        await saveFn({ data: { kind: "activity", row: plan.activity } });
        await Promise.all(plan.writes.map((row) => saveFn({ data: { kind: "expense", row } })));
      } else {
        await saveFn({ data: input });
      }
      if (input.kind === "expense" && previous !== undefined && previous !== null) {
        await syncActivityCosts(input.row, previous);
      }
      await client.invalidateQueries({ queryKey: ["trip"] });
      toast.success("Salvo na viagem");
      return true;
    } catch {
      if (previous !== undefined) {
        client.setQueryData(["trip"], previous);
      }
      toast.error(
        "Não foi possível salvar. O item pode ter mudado no outro aparelho. Atualize e tente novamente.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function syncActivityCosts(row: Expense, previous: TripData): Promise<void> {
    const before = previous.expenses.find((item) => item.id === row.id);
    const after = [...previous.expenses.filter((item) => item.id !== row.id), row];
    const ids = new Set([row.activity_id, before?.activity_id ?? null]);
    const updates = previous.activities.filter(
      (activity) =>
        ids.has(activity.id) &&
        after.some((item) => item.activity_id === activity.id) &&
        linkedPlanned(activity.id, after) !== activity.estimated_cost,
    );
    await Promise.all(
      updates.map((activity) =>
        saveFn({
          data: {
            kind: "activity",
            row: { ...activity, estimated_cost: linkedPlanned(activity.id, after) },
          },
        }),
      ),
    );
  }
  async function syncAfterDelete(id: string, before: TripData): Promise<void> {
    const removed = before.expenses.find((item) => item.id === id);
    const activity = before.activities.find((item) => item.id === removed?.activity_id);
    if (removed === undefined || activity === undefined) {
      return;
    }
    const remaining = before.expenses.filter((item) => item.id !== id);
    const cost = linkedPlanned(activity.id, remaining);
    if (cost !== activity.estimated_cost) {
      await saveFn({ data: { kind: "activity", row: { ...activity, estimated_cost: cost } } });
    }
  }
  async function remove(
    kind: "activity" | "expense" | "packing",
    id: string,
    revision: number,
  ): Promise<boolean> {
    setBusy(true);
    const before = client.getQueryData<TripData | null>(["trip"]);
    try {
      await deleteFn({ data: { kind, id, revision } });
      if (kind === "expense" && before !== undefined && before !== null) {
        await syncAfterDelete(id, before);
      }
      await client.invalidateQueries({ queryKey: ["trip"] });
      toast.success("Item excluído");
      return true;
    } catch {
      toast.error("Não foi possível excluir. Atualize e tente novamente.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function lock(): Promise<void> {
    await lockFn();
    client.setQueryData(["trip"], null);
  }
  async function exportPdf(): Promise<void> {
    try {
      const { downloadItineraryPdf } = await import("@/lib/itinerary-pdf");
      downloadItineraryPdf(data);
      toast.success("PDF do roteiro gerado");
    } catch {
      toast.error("Não foi possível gerar o PDF. Tente novamente.");
    }
  }
  function backup(): void {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "viagem-arraial-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }
  const total = financeTotals(data.expenses);
  const budget = budgetTotal(data.trip.budgets);
  const remaining = budget - total.actual;
  const daily = data.activities
    .filter((activity) => activity.day === day)
    .toSorted((a, b) => a.start_time.localeCompare(b.start_time));
  const finished = daily.filter((activity) => activity.completed).length;
  const packed = data.packing.filter((item) => item.checked).length;
  const packingProgress =
    data.packing.length === 0 ? 0 : Math.round((packed / data.packing.length) * 100);
  const visibleExpenses = data.expenses.filter(
    (expense) =>
      (category === "Todas" || expense.category === category) &&
      normalizeSearch(expense.description).includes(normalizeSearch(query.trim())) &&
      (status === "Todos" ||
        (status === "Pagos"
          ? paymentStatus(expense) === "Pago"
          : paymentStatus(expense) !== "Pago")),
  );
  const celebration =
    day.slice(5) === "12-18"
      ? "Aniversário de casamento civil"
      : day.slice(5) === "12-21"
        ? "Aniversário de casamento na igreja"
        : "";
  const tabs = [
    { id: "itinerary", label: "Roteiro", icon: MapPin },
    { id: "finance", label: "Financeiro", icon: Wallet },
    { id: "packing", label: "Checklist Geral", icon: Luggage },
  ];
  return (
    <div className="trip-app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-mark">
            <Waves />
          </div>
          <div className="header-title">
            <h1>{data.trip.title === "" ? "Viagem Arraial d’Ajuda" : data.trip.title}</h1>
            <Button
              variant="ghost"
              className="dates-button"
              onClick={() => {
                setEditor({ kind: "settings" });
              }}
            >
              <CalendarDays />
              {dayLabel(data.trip.start_date, { day: "2-digit", month: "2-digit" })} —{" "}
              {dayLabel(data.trip.end_date, { day: "2-digit", month: "2-digit", year: "numeric" })}
              <Pencil />
            </Button>
          </div>
          <div className="header-actions">
            <span className="planning-dot">{data.trip.started ? "Em viagem" : "Planejando"}</span>
            <Button
              variant="ghost"
              size="icon"
              title="Configurações"
              aria-label="Configurações"
              onClick={() => {
                setEditor({ kind: "settings" });
              }}
            >
              <Settings2 />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Sair / Bloquear tela"
              aria-label="Sair / Bloquear tela"
              onClick={() => {
                void lock();
              }}
            >
              <LockKeyhole />
            </Button>
          </div>
        </div>
      </header>
      <main className="main-content">
        <section className="destination">
          <img src={coast.url} alt="Praia e mar de Arraial d’Ajuda" />
          <div className="destination-shade" />
          <div className="destination-copy">
            <span className="eyebrow">
              <MapPin /> NOSSO PRÓXIMO DESTINO
            </span>
            <h2>
              Arraial d’Ajuda
              <span>{data.trip.destination === "" ? "Bahia, Brasil" : data.trip.destination}</span>
            </h2>
          </div>
          <div className="destination-details">
            <span>
              <Car />
              Cachoeiro de Itapemirim → Arraial
            </span>
            <span>
              <BedDouble />
              Villa Sunset
            </span>
          </div>
          <div className="destination-tag">
            <Heart />
            {data.trip.travelers.length === 0
              ? "Dias para celebrar nós dois"
              : data.trip.travelers.join(" e ")}
          </div>
        </section>
        <section className="trip-overview">
          <div className="overview-item">
            <span className="overview-icon">
              <CalendarDays />
            </span>
            <div>
              <strong>{days.length} dias de viagem</strong>
              <span>{dayLabel(data.trip.start_date, { month: "long", year: "numeric" })}</span>
            </div>
          </div>
          <div className="overview-item">
            <span className="overview-icon rose">
              <Heart />
            </span>
            <div>
              <strong>Dois motivos para celebrar</strong>
              <span>18/12 · Civil &nbsp; 21/12 · Igreja</span>
            </div>
          </div>
          <div className="overview-item">
            <span className="overview-icon gold">
              <Wallet />
            </span>
            <div>
              <strong>{currency(total.planned)} previstos</strong>
              <span>{currency(total.actual)} realizados</span>
            </div>
          </div>
          <Button
            disabled={busy}
            className="start-button"
            variant={data.trip.started ? "secondary" : "default"}
            onClick={() => {
              void save({ kind: "trip", row: { ...data.trip, started: !data.trip.started } });
            }}
          >
            {data.trip.started ? <Check /> : <Play />}
            {data.trip.started ? "Viagem iniciada" : "Iniciar viagem"}
          </Button>
        </section>
        <nav className="tab-nav" aria-label="Navegação principal">
          {tabs.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              className={`tab-button ${tab === item.id ? "active" : ""}`}
              onClick={() => {
                if (item.id === "itinerary" || item.id === "finance" || item.id === "packing") {
                  setTab(item.id);
                }
              }}
            >
              <item.icon />
              {item.label}
              {item.id === "packing" && (
                <span className="tab-counter">
                  {packed}/{data.packing.length}
                </span>
              )}
            </Button>
          ))}
          <span className="sync-state">
            <span />
            {busy ? "Salvando…" : "Viagem compartilhada"}
          </span>
        </nav>
        {tab === "itinerary" && (
          <>
            <section className="days-section">
              <div className="section-heading">
                <div>
                  <h2>Nosso roteiro</h2>
                  <p>Um dia de cada vez, no nosso ritmo.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      void exportPdf();
                    }}
                  >
                    <FileDown />
                    Baixar roteiro em PDF
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditor({ kind: "settings" });
                    }}
                  >
                    <CalendarDays />
                    Editar dias
                  </Button>
                </div>
              </div>
              <div className="day-selector">
                {days.map((value, index) => (
                  <Button
                    key={value}
                    variant="ghost"
                    className={`day-button ${value === day ? "selected" : ""} ${value === today && data.trip.started ? "today" : ""}`}
                    onClick={() => {
                      setSelected(value);
                    }}
                  >
                    <span className="day-number">DIA {index + 1}</span>
                    <strong>
                      {dayLabel(value, { day: "2-digit" })}
                      <span>{dayLabel(value, { month: "short" }).replace(".", "")}</span>
                    </strong>
                    <span>{dayLabel(value, { weekday: "short" }).replace(".", "")}</span>
                    {(value.slice(5) === "12-18" || value.slice(5) === "12-21") && (
                      <Heart className="day-heart" />
                    )}
                  </Button>
                ))}
              </div>
            </section>
            <div className="itinerary-layout">
              <section className="timeline-section">
                <div className="section-heading daily-heading">
                  <div>
                    <span className="eyebrow text-primary">
                      DIA {days.indexOf(day) + 1}{" "}
                      {day === today && data.trip.started ? "· HOJE" : ""}
                    </span>
                    <h2 className="capitalize">
                      {dayLabel(day, { weekday: "long", day: "numeric", month: "long" })}
                    </h2>
                  </div>
                  <Button
                    onClick={() => {
                      setEditor({ kind: "activity", row: blankActivity(day) });
                    }}
                  >
                    <Plus />
                    Nova atividade
                  </Button>
                </div>
                {celebration !== "" && (
                  <div className="celebration">
                    <Heart />
                    <div>
                      <strong>{celebration}</strong>
                      <span>Hoje é dia de comemorar nossa história.</span>
                    </div>
                    <span className="celebration-spark">♡</span>
                  </div>
                )}
                <div className="timeline">
                  {daily.length === 0 && (
                    <div className="empty-state">
                      <Palmtree />
                      <h3>Um dia cheio de possibilidades</h3>
                      <p>Nenhuma atividade planejada para este dia.</p>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setEditor({ kind: "activity", row: blankActivity(day) });
                        }}
                      >
                        <Plus />
                        Adicionar atividade
                      </Button>
                    </div>
                  )}
                  {daily.map((activity) => (
                    <article
                      key={activity.id}
                      className={`activity-card ${activity.completed ? "completed" : ""}`}
                    >
                      <span className="timeline-dot">
                        <CategoryIcon category={activity.category} />
                      </span>
                      <div className="activity-head">
                        <span
                          className={`category-label ${activity.category === "Restaurante / Alimentação" ? "food" : ""}`}
                        >
                          <CategoryIcon category={activity.category} />
                          {activity.category === "Restaurante / Alimentação"
                            ? "Restaurante"
                            : activity.category}
                        </span>
                        <span className="activity-time">
                          <Clock3 />
                          {activity.start_time}{" "}
                          {activity.end_time === "" ? "" : `— ${activity.end_time}`}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Duplicar ${activity.title}`}
                          title="Duplicar atividade"
                          onClick={() => {
                            setEditor({
                              kind: "activity",
                              row: duplicateActivity(activity, data.expenses),
                            });
                          }}
                        >
                          <Copy />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar ${activity.title}`}
                          title="Editar atividade"
                          onClick={() => {
                            setEditor({ kind: "activity", row: activity });
                          }}
                        >
                          <Pencil />
                        </Button>
                      </div>
                      <h3>{activity.title}</h3>
                      {activity.location !== "" && (
                        <a
                          className="activity-location"
                          href={activityLocationUrl(activity)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <MapPin />
                          {activity.location}
                          <ExternalLink />
                        </a>
                      )}
                      {activity.reservation_required && (
                        <span
                          className={`reservation ${activity.reservation_status === "Confirmado" ? "confirmed" : ""}`}
                        >
                          <span />
                          {activity.reservation_status === "Pendente"
                            ? "Reserva pendente"
                            : activity.reservation_status}
                          {activity.reservation_note === ""
                            ? ""
                            : ` · ${activity.reservation_note}`}
                        </span>
                      )}
                      <p className="mt-3 text-xs text-primary">
                        Custo estimado: {currency(activityCost(activity, data.expenses))}
                      </p>
                      {data.expenses.some((expense) => expense.activity_id === activity.id) && (
                        <ul className="mt-2 grid gap-1.5">
                          {data.expenses
                            .filter((expense) => expense.activity_id === activity.id)
                            .map((expense) => (
                              <li
                                key={expense.id}
                                className="flex items-start justify-between gap-3 rounded-md bg-muted/60 px-3 py-1.5 text-[11px]"
                              >
                                <span className="min-w-0">
                                  <strong className="block text-xs font-medium text-foreground">
                                    {expense.description}
                                  </strong>
                                  <span className="text-muted-foreground">
                                    {expense.category} · {paymentStatus(expense)}
                                  </span>
                                </span>
                                <span className="shrink-0 text-right text-muted-foreground">
                                  <strong className="block text-xs font-medium text-foreground">
                                    {currency(expense.planned)}
                                  </strong>
                                  Pago {currency(expense.actual)} · Falta{" "}
                                  {currency(paymentRemaining(expense))}
                                </span>
                              </li>
                            ))}
                        </ul>
                      )}
                      {activity.notes !== "" && <p className="activity-notes">{activity.notes}</p>}
                      {activity.menu_url !== "" && (
                        <a
                          className="activity-location"
                          href={activity.menu_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Utensils />
                          Cardápio
                          <ExternalLink />
                        </a>
                      )}
                      {activity.checklist.length > 0 && (
                        <div className="activity-checklist">
                          <span className="small-label">ANTES DE SAIR</span>
                          <div>
                            {activity.checklist.map((item) => (
                              <label
                                key={item.id}
                                className={`check-line ${item.checked ? "checked" : ""}`}
                              >
                                <input
                                  type="checkbox"
                                  disabled={busy}
                                  checked={item.checked}
                                  onChange={() => {
                                    void save({
                                      kind: "activity",
                                      row: {
                                        ...activity,
                                        checklist: activity.checklist.map((current) =>
                                          current.id === item.id
                                            ? { ...current, checked: !current.checked }
                                            : current,
                                        ),
                                      },
                                    });
                                  }}
                                />
                                {item.title}
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="activity-footer">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditor({ kind: "activity", row: activity });
                          }}
                        >
                          <Plus />
                          Editar detalhes
                        </Button>
                        <label className="check-line completion">
                          <input
                            type="checkbox"
                            disabled={busy}
                            checked={activity.completed}
                            onChange={() => {
                              void save({
                                kind: "activity",
                                row: { ...activity, completed: !activity.completed },
                              });
                            }}
                          />
                          {activity.completed ? "Concluída" : "Marcar como concluída"}
                        </label>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
              <aside className="day-sidebar">
                <section className="sidebar-section">
                  <span className="small-label">RESUMO DO DIA</span>
                  <h3>Mais leve, mais presente.</h3>
                  <div className="daily-progress">
                    <span>
                      {finished} de {daily.length} atividades concluídas
                    </span>
                    <progress max={daily.length || 1} value={finished} />
                  </div>
                  <div className="side-stat">
                    <MapPin />
                    <span>Atividades planejadas</span>
                    <strong>{daily.length}</strong>
                  </div>
                  <div className="side-stat">
                    <Wallet />
                    <span>Orçamento do dia</span>
                    <strong>
                      {currency(
                        data.expenses
                          .filter((expense) => expense.day === day)
                          .reduce((sum, expense) => sum + expense.planned, 0),
                      )}
                    </strong>
                  </div>
                </section>
                <section className="sidebar-section suitcase">
                  <Luggage />
                  <h3>A mala já está pronta?</h3>
                  <p>
                    {packed} de {data.packing.length} itens conferidos
                  </p>
                  <progress max="100" value={packingProgress} />
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setTab("packing");
                    }}
                  >
                    Ver checklist geral
                    <ArrowRight />
                  </Button>
                </section>
                <div className="side-note">
                  <Waves />
                  <p>
                    O melhor da viagem é<br />
                    <strong>quem vai com a gente.</strong>
                  </p>
                </div>
                {data.trip.started && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditor({ kind: "expense", row: blankExpense(day) });
                    }}
                  >
                    <Plus />
                    Lançar gasto agora
                  </Button>
                )}
              </aside>
            </div>
          </>
        )}
        {tab === "finance" && (
          <section className="finance-section">
            <div className="section-heading">
              <div>
                <h2>Financeiro</h2>
                <p>Nossas escolhas, sem surpresas.</p>
              </div>
              <Button
                onClick={() => {
                  setEditor({ kind: "expense", row: blankExpense() });
                }}
              >
                <Plus />
                Novo gasto
              </Button>
            </div>
            <div className="kpi-grid">
              <div className="kpi">
                <span>
                  <Wallet /> Total orçado
                </span>
                <strong>{currency(budget)}</strong>
                <small>Limite por categoria</small>
              </div>
              <div className="kpi">
                <span>
                  <Wallet />
                  Total previsto
                </span>
                <strong>{currency(total.planned)}</strong>
                <small>Planejamento do roteiro</small>
              </div>
              <div className="kpi">
                <span>
                  <CircleCheck />
                  Total realizado
                </span>
                <strong>{currency(total.actual)}</strong>
                <small>Gastos registrados</small>
              </div>
              <div className={`kpi ${remaining >= 0 ? "positive" : "negative"}`}>
                <span>
                  <Navigation />
                  Saldo do orçamento
                </span>
                <strong>{currency(remaining)}</strong>
                <small>{remaining >= 0 ? "Dentro do orçamento" : "Acima do orçamento"}</small>
              </div>
            </div>
            <div className="finance-layout">
              <section>
                <div className="relative mb-4">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    aria-label="Pesquisar gastos pela descrição"
                    placeholder="Pesquisar pela descrição (ex.: Santo Porco)"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                    }}
                    className="h-10 w-full rounded-md border bg-card pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div className="filters">
                  <select
                    aria-label="Filtrar por categoria"
                    value={category}
                    onChange={(event) => {
                      setCategory(event.target.value);
                    }}
                  >
                    {["Todas", ...expenseCategories].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                  <div className="segmented">
                    {["Todos", "Pendentes", "Pagos"].map((value) => (
                      <Button
                        variant="ghost"
                        key={value}
                        className={status === value ? "active" : ""}
                        onClick={() => {
                          setStatus(value);
                        }}
                      >
                        {value}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="expense-list">
                  <div className="expense-list-head">
                    <span>Descrição</span>
                    <span>Previsto / Realizado</span>
                  </div>
                  {visibleExpenses.length === 0 && (
                    <div className="empty-state">
                      <Wallet />
                      <h3>
                        {query.trim() === ""
                          ? "Nenhum gasto nesta seleção"
                          : `Nenhum gasto encontrado para “${query.trim()}”`}
                      </h3>
                    </div>
                  )}
                  {visibleExpenses.map((expense) => (
                    <div className="expense-row" key={expense.id}>
                      <span className="expense-icon">
                        <Wallet />
                      </span>
                      <div className="expense-description">
                        <Button
                          variant="link"
                          onClick={() => {
                            setEditor({ kind: "expense", row: expense });
                          }}
                        >
                          {expense.description}
                          <Pencil />
                        </Button>
                        <span>
                          {expense.category}
                          {expense.day === ""
                            ? ""
                            : ` · ${dayLabel(expense.day, { day: "2-digit", month: "2-digit" })}`}
                          {expense.activity_id === null ? "" : " · Vinculado ao roteiro"}
                        </span>
                        {expense.notes !== "" && <span>{expense.notes}</span>}
                      </div>
                      <div className="expense-values">
                        <strong>{currency(expense.planned)}</strong>
                        <span>Pago: {currency(expense.actual)}</span>
                        <span>Falta: {currency(paymentRemaining(expense))}</span>
                      </div>
                      <span
                        className={`payment-label ${paymentStatus(expense) === "Pago" ? "paid" : ""}`}
                      >
                        {paymentStatus(expense)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
              <aside className="category-chart">
                <h3>Por categoria</h3>
                <div className="chart-legend">
                  <span>Previsto</span>
                  <span>Realizado</span>
                </div>
                {expenseCategories.map((value) => {
                  const group = data.expenses.filter((expense) => expense.category === value);
                  const sums = financeTotals(group);
                  const max = Math.max(sums.planned, sums.actual, 1);
                  return (
                    <div key={value} className="chart-category">
                      <div>
                        <span>{value}</span>
                        <strong>{currency(sums.planned)}</strong>
                      </div>
                      <progress max={max} value={sums.planned} />
                      <progress className="actual-progress" max={max} value={sums.actual} />
                      <small>
                        Orçado: {currency(data.trip.budgets[value] ?? 0)} · {currency(sums.actual)}{" "}
                        realizados
                      </small>
                    </div>
                  );
                })}
              </aside>
            </div>
          </section>
        )}
        {tab === "packing" && (
          <section className="packing-section">
            <div className="section-heading">
              <div>
                <h2>Checklist geral</h2>
                <p>Tudo pronto para sair de casa.</p>
              </div>
              <Button
                onClick={() => {
                  setEditor({
                    kind: "packing",
                    row: {
                      id: crypto.randomUUID(),
                      trip_id: "arraial",
                      revision: 0,
                      title: "",
                      category: "Documentos",
                      checked: false,
                      responsible: "",
                      deadline: "",
                      notes: "",
                    },
                  });
                }}
              >
                <Plus />
                Novo item
              </Button>
            </div>
            <div className="packing-summary">
              <span className="overview-icon">
                <CheckCheck />
              </span>
              <div>
                <h3>
                  {packed === data.packing.length && packed > 0
                    ? "Tudo conferido!"
                    : "A viagem começa na mala"}
                </h3>
                <p>
                  {packed} de {data.packing.length} itens conferidos
                </p>
                <progress value={packingProgress} max="100" />
              </div>
              <strong>{packingProgress}%</strong>
            </div>
            <div className="packing-grid">
              {packingCategories
                .filter((value) => data.packing.some((item) => item.category === value))
                .map((value) => (
                  <section key={value} className="packing-group">
                    <h3>
                      <Luggage />
                      {value}
                      <span>
                        {
                          data.packing.filter((item) => item.category === value && item.checked)
                            .length
                        }
                        /{data.packing.filter((item) => item.category === value).length}
                      </span>
                    </h3>
                    {data.packing
                      .filter((item) => item.category === value)
                      .map((item) => (
                        <div key={item.id} className="packing-row">
                          <label className={`check-line ${item.checked ? "checked" : ""}`}>
                            <input
                              type="checkbox"
                              disabled={busy}
                              checked={item.checked}
                              onChange={() => {
                                void save({
                                  kind: "packing",
                                  row: { ...item, checked: !item.checked },
                                });
                              }}
                            />
                            <span className="min-w-0">
                              {item.title}
                              {(item.responsible !== "" || item.deadline !== "") && (
                                <small className="mt-1 block text-muted-foreground">
                                  {item.responsible}
                                  {item.deadline === ""
                                    ? ""
                                    : ` · Prazo: ${dayLabel(item.deadline, { day: "2-digit", month: "2-digit", year: "numeric" })}`}
                                </small>
                              )}
                              {item.notes !== "" && (
                                <small className="mt-1 block text-muted-foreground">
                                  {item.notes}
                                </small>
                              )}
                            </span>
                          </label>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Editar item"
                            aria-label={`Editar ${item.title}`}
                            onClick={() => {
                              setEditor({ kind: "packing", row: item });
                            }}
                          >
                            <Pencil />
                          </Button>
                        </div>
                      ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditor({
                          kind: "packing",
                          row: {
                            id: crypto.randomUUID(),
                            trip_id: "arraial",
                            revision: 0,
                            title: "",
                            category: value,
                            checked: false,
                            responsible: "",
                            deadline: "",
                            notes: "",
                          },
                        });
                      }}
                    >
                      <Plus />
                      Adicionar item
                    </Button>
                  </section>
                ))}
            </div>
          </section>
        )}
        <footer className="app-footer">
          <Waves />
          <span>Feito de planos. Vivido a dois.</span>
          <Button
            variant="ghost"
            size="sm"
            title="Atualizar viagem"
            onClick={() => {
              void client.invalidateQueries({ queryKey: ["trip"] });
            }}
          >
            <RefreshCw />
            Atualizar
          </Button>
        </footer>
      </main>
      {editor?.kind === "activity" && (
        <ActivityEditor
          activity={editor.row}
          trip={data.trip}
          saved={data.activities.find((item) => item.id === editor.row.id)}
          expenses={data.expenses}
          save={save}
          remove={remove}
          close={() => {
            setEditor(null);
          }}
          busy={busy}
        />
      )}
      {editor?.kind === "expense" && (
        <ExpenseEditor
          expense={editor.row}
          trip={data.trip}
          activities={data.activities}
          save={save}
          remove={remove}
          close={() => {
            setEditor(null);
          }}
          busy={busy}
        />
      )}
      {editor?.kind === "packing" && (
        <PackingEditor
          item={editor.row}
          save={save}
          remove={remove}
          close={() => {
            setEditor(null);
          }}
          busy={busy}
        />
      )}
      {editor?.kind === "settings" && (
        <SettingsEditor
          trip={data.trip}
          save={save}
          close={() => {
            setEditor(null);
          }}
          busy={busy}
          backup={backup}
        />
      )}
    </div>
  );
}
