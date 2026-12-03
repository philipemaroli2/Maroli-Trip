import { useState } from "react";
import type { KeyboardEvent, ReactElement, ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  activityCategories,
  expenseCategories,
  packingCategories,
  currency,
  getDays,
  dayLabel,
  activityExpense,
  expenseCategoryFor,
  linkedPlanned,
  paymentRemaining,
  paymentStatus,
} from "@/lib/trip-model";
import type { Activity, Expense, PackingItem, Trip, SaveInput } from "@/lib/trip-model";

interface EditorProps {
  save: (input: SaveInput) => Promise<boolean>;
  remove: (
    kind: "activity" | "expense" | "packing",
    id: string,
    revision: number,
  ) => Promise<boolean>;
  close: () => void;
  busy: boolean;
}
export function Field({ label, children }: { label: string; children: ReactNode }): ReactElement {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<string>;
  onChange: (value: string) => void;
}): ReactElement {
  return (
    <Field label={label}>
      <select
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </Field>
  );
}
function EditorShell({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}): ReactElement {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
    >
      <DialogContent className="editor-dialog">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>Detalhes da viagem</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
function blockEnter(event: KeyboardEvent<HTMLInputElement>): void {
  if (event.key === "Enter") {
    event.preventDefault();
  }
}
function ActivityExpenses({
  activity,
  payments,
  save,
  busy,
  ensureSaved,
}: {
  activity: Activity;
  payments: Array<Expense>;
  save: EditorProps["save"];
  busy: boolean;
  ensureSaved: () => Promise<boolean>;
}): ReactElement {
  const [draft, setDraft] = useState<Expense | null>(null);
  async function commit(row: Expense): Promise<void> {
    if (!(await ensureSaved())) {
      return;
    }
    const paid = row.actual > 0 && row.actual >= row.planned;
    if (await save({ kind: "expense", row: { ...row, paid } })) {
      setDraft(null);
    }
  }
  async function togglePaid(expense: Expense, checked: boolean): Promise<void> {
    await save({
      kind: "expense",
      row: {
        ...expense,
        paid: checked,
        actual: checked ? Math.max(expense.planned, expense.actual) : 0,
      },
    });
  }
  return (
    <section className="editor-section">
      <h3>Financeiro desta atividade</h3>
      {payments.length === 0 && draft === null && (
        <p className="text-xs text-muted-foreground">Nenhum gasto lançado para esta atividade.</p>
      )}
      {payments.map((expense) =>
        draft?.id === expense.id ? null : (
          <div key={expense.id} className="min-w-0 border-b pb-3">
            <p className="text-sm font-medium">{expense.description}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {expense.category} · Previsto: {currency(expense.planned)} · Já pago:{" "}
              {currency(expense.actual)} · Falta pagar: {currency(paymentRemaining(expense))}
            </p>
            {expense.notes !== "" && (
              <p className="mt-1 text-xs text-muted-foreground">{expense.notes}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <label className="check-line">
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={paymentStatus(expense) === "Pago"}
                  onChange={(event) => {
                    void togglePaid(expense, event.target.checked);
                  }}
                />
                Totalmente pago
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => {
                  setDraft(expense);
                }}
              >
                Editar
              </Button>
            </div>
          </div>
        ),
      )}
      {draft === null ? (
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => {
            setDraft({
              ...activityExpense(activity, 0),
              description: "",
              category: expenseCategoryFor(activity.category),
            });
          }}
        >
          <Plus />
          Adicionar gasto
        </Button>
      ) : (
        <div className="grid gap-3">
          <Field label="Descrição">
            <Input
              onKeyDown={blockEnter}
              value={draft.description}
              placeholder="Ex.: Entrada, bebidas, estacionamento"
              onChange={(event) => {
                setDraft({ ...draft, description: event.target.value });
              }}
            />
          </Field>
          <SelectField
            label="Categoria"
            value={draft.category}
            options={expenseCategories}
            onChange={(category) => {
              setDraft({ ...draft, category });
            }}
          />
          <div className="form-grid">
            <Field label="Valor previsto (R$)">
              <Input
                onKeyDown={blockEnter}
                type="number"
                min="0"
                step="0.01"
                value={draft.planned}
                onChange={(event) => {
                  setDraft({ ...draft, planned: Number(event.target.value) });
                }}
              />
            </Field>
            <Field label="Valor pago (R$)">
              <Input
                onKeyDown={blockEnter}
                type="number"
                min="0"
                step="0.01"
                value={draft.actual}
                onChange={(event) => {
                  setDraft({ ...draft, actual: Number(event.target.value) });
                }}
              />
            </Field>
          </div>
          <Field label="Observação">
            <Textarea
              value={draft.notes}
              onChange={(event) => {
                setDraft({ ...draft, notes: event.target.value });
              }}
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => {
                setDraft(null);
              }}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={busy || draft.description.trim() === ""}
              onClick={() => {
                void commit(draft);
              }}
            >
              Salvar gasto
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
export function ActivityEditor({
  activity,
  saved,
  trip,
  save,
  remove,
  close,
  busy,
  expenses,
}: EditorProps & {
  activity: Activity;
  saved: Activity | undefined;
  trip: Trip;
  expenses: Array<Expense>;
}): ReactElement {
  const payments = expenses.filter((expense) => expense.activity_id === activity.id);
  const [row, setRow] = useState(activity);
  const hasPayments = payments.length > 0;
  const live = {
    ...row,
    revision: saved?.revision ?? row.revision,
    estimated_cost: hasPayments ? linkedPlanned(activity.id, expenses) : row.estimated_cost,
  };
  async function ensureSaved(): Promise<boolean> {
    return saved !== undefined || (await save({ kind: "activity", row: live }));
  }
  async function submit(): Promise<void> {
    if (await save({ kind: "activity", row: live })) {
      close();
    }
  }
  return (
    <EditorShell
      title={activity.title === "" ? "Nova atividade" : "Editar atividade"}
      close={close}
    >
      <form
        className="editor-form"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <Field label="Título da atividade">
          <Input
            required
            value={row.title}
            onChange={(event) => {
              setRow({ ...row, title: event.target.value });
            }}
            placeholder="O que vamos fazer?"
          />
        </Field>
        <div className="form-grid">
          <SelectField
            label="Categoria"
            value={row.category}
            options={activityCategories}
            onChange={(category) => {
              setRow({ ...row, category });
            }}
          />
          <Field label="Dia">
            <select
              value={row.day}
              onChange={(event) => {
                setRow({ ...row, day: event.target.value });
              }}
            >
              {getDays(trip.start_date, trip.end_date).map((day) => (
                <option key={day} value={day}>
                  {dayLabel(day)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Início">
            <Input
              type="time"
              value={row.start_time}
              onChange={(event) => {
                setRow({ ...row, start_time: event.target.value });
              }}
            />
          </Field>
          <Field label="Fim">
            <Input
              type="time"
              value={row.end_time}
              onChange={(event) => {
                setRow({ ...row, end_time: event.target.value });
              }}
            />
          </Field>
        </div>
        <Field label="Local">
          <Input
            value={row.location}
            onChange={(event) => {
              setRow({ ...row, location: event.target.value });
            }}
            placeholder="Nome ou endereço"
          />
        </Field>
        <Field label="Link correto do local (opcional)">
          <Input
            type="url"
            inputMode="url"
            value={row.location_url}
            onChange={(event) => {
              setRow({ ...row, location_url: event.target.value });
            }}
            placeholder="Cole aqui o link do Google Maps ou do local"
          />
        </Field>
        <label className="check-line">
          <input
            type="checkbox"
            checked={row.reservation_required}
            onChange={(event) => {
              setRow({
                ...row,
                reservation_required: event.target.checked,
                reservation_status: event.target.checked ? "Pendente" : "Não precisa",
              });
            }}
          />
          Requer agendamento / reserva
        </label>
        <SelectField
          label="Status da reserva"
          value={row.reservation_status}
          options={["Não precisa", "Planejado", "Pendente", "Confirmado"]}
          onChange={(reservation_status) => {
            setRow({ ...row, reservation_status });
          }}
        />
        <Field label="Código / observação da reserva">
          <Input
            value={row.reservation_note}
            onChange={(event) => {
              setRow({ ...row, reservation_note: event.target.value });
            }}
          />
        </Field>
        <Field label="Custo estimado (R$)">
          <Input
            type="number"
            min="0"
            step="0.01"
            value={live.estimated_cost}
            disabled={hasPayments}
            onChange={(event) => {
              setRow({ ...row, estimated_cost: Number(event.target.value) });
            }}
          />
        </Field>
        <ActivityExpenses
          activity={live}
          payments={payments}
          save={save}
          busy={busy}
          ensureSaved={ensureSaved}
        />
        <Field label="Observações">
          <Textarea
            value={row.notes}
            onChange={(event) => {
              setRow({ ...row, notes: event.target.value });
            }}
          />
        </Field>
        <Field label="Link do cardápio digital">
          <Input
            type="url"
            placeholder="https://"
            value={row.menu_url}
            onChange={(event) => {
              setRow({ ...row, menu_url: event.target.value });
            }}
          />
        </Field>
        <section className="editor-section">
          <h3>Coisas para levar</h3>
          {row.checklist.map((item) => (
            <div className="menu-editor-top" key={item.id}>
              <Input
                required
                aria-label="Item para levar"
                value={item.title}
                onChange={(event) => {
                  setRow({
                    ...row,
                    checklist: row.checklist.map((current) =>
                      current.id === item.id ? { ...current, title: event.target.value } : current,
                    ),
                  });
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Excluir item para levar"
                onClick={() => {
                  setRow({
                    ...row,
                    checklist: row.checklist.filter((current) => current.id !== item.id),
                  });
                }}
              >
                <Trash2 />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRow({
                ...row,
                checklist: [
                  ...row.checklist,
                  { id: crypto.randomUUID(), title: "", checked: false },
                ],
              });
            }}
          >
            <Plus />
            Adicionar item para levar
          </Button>
        </section>
        <label className="check-line">
          <input
            type="checkbox"
            checked={row.completed}
            onChange={(event) => {
              setRow({ ...row, completed: event.target.checked });
            }}
          />
          Atividade concluída
        </label>
        <div className="editor-footer">
          {activity.title !== "" && (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => {
                if (window.confirm("Excluir esta atividade? O gasto vinculado será mantido.")) {
                  void remove("activity", activity.id, activity.revision).then((ok) => {
                    if (ok) {
                      close();
                    }
                    return ok;
                  });
                }
              }}
            >
              <Trash2 />
              Excluir
            </Button>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Salvando…" : "Salvar atividade"}
          </Button>
        </div>
      </form>
    </EditorShell>
  );
}
export function ExpenseEditor({
  expense,
  trip,
  save,
  remove,
  close,
  busy,
  activities,
}: EditorProps & {
  expense: Expense;
  trip: Trip;
  activities: Array<Activity>;
}): ReactElement {
  const [row, setRow] = useState(expense);
  return (
    <EditorShell title={expense.description === "" ? "Novo gasto" : "Editar gasto"} close={close}>
      <form
        className="editor-form"
        onSubmit={(event) => {
          event.preventDefault();
          void save({ kind: "expense", row }).then((ok) => {
            if (ok) {
              close();
            }
            return ok;
          });
        }}
      >
        <Field label="Descrição">
          <Input
            required
            value={row.description}
            onChange={(event) => {
              setRow({ ...row, description: event.target.value });
            }}
          />
        </Field>
        <SelectField
          label="Categoria"
          value={row.category}
          options={expenseCategories}
          onChange={(category) => {
            setRow({ ...row, category });
          }}
        />
        <Field label="Dia da viagem (opcional)">
          <select
            value={row.day}
            onChange={(event) => {
              setRow({ ...row, day: event.target.value });
            }}
          >
            <option value="">Sem dia específico</option>
            {getDays(trip.start_date, trip.end_date).map((day) => (
              <option key={day} value={day}>
                {dayLabel(day)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Atividade do roteiro (opcional)">
          <select
            value={row.activity_id ?? ""}
            onChange={(event) => {
              const activity = activities.find((item) => item.id === event.target.value);
              setRow(
                activity === undefined
                  ? { ...row, activity_id: null }
                  : { ...row, activity_id: activity.id, day: activity.day },
              );
            }}
          >
            <option value="">Sem vínculo com o roteiro</option>
            {activities
              .toSorted((a, b) =>
                `${a.day} ${a.start_time}`.localeCompare(`${b.day} ${b.start_time}`),
              )
              .map((activity) => (
                <option key={activity.id} value={activity.id}>
                  {dayLabel(activity.day, { day: "2-digit", month: "2-digit" })} · {activity.title}
                </option>
              ))}
          </select>
        </Field>
        <div className="form-grid">
          <Field label="Valor previsto (R$)">
            <Input
              type="number"
              min="0"
              step="0.01"
              required
              value={row.planned}
              onChange={(event) => {
                setRow({ ...row, planned: Number(event.target.value) });
              }}
            />
          </Field>
          <Field label="Valor já pago / realizado (R$)">
            <Input
              type="number"
              min="0"
              step="0.01"
              required
              value={row.actual}
              onChange={(event) => {
                const actual = Number(event.target.value);
                setRow({ ...row, actual, paid: actual > 0 && actual >= row.planned });
              }}
            />
          </Field>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t pt-3">
          <span className="text-sm text-muted-foreground">Falta pagar</span>
          <strong className="text-primary">{currency(paymentRemaining(row))}</strong>
        </div>
        <p className="text-xs text-muted-foreground">{paymentStatus(row)}</p>
        <label className="check-line">
          <input
            type="checkbox"
            checked={row.paid}
            onChange={(event) => {
              setRow({
                ...row,
                paid: event.target.checked,
                actual: event.target.checked ? Math.max(row.planned, row.actual) : row.actual,
              });
            }}
          />
          Totalmente pago
        </label>
        <Field label="Observações do gasto">
          <Textarea
            value={row.notes}
            onChange={(event) => {
              setRow({ ...row, notes: event.target.value });
            }}
          />
        </Field>
        <div className="editor-footer">
          {expense.description !== "" && (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => {
                if (window.confirm("Excluir este gasto?")) {
                  void remove("expense", row.id, row.revision).then((ok) => {
                    if (ok) {
                      close();
                    }
                    return ok;
                  });
                }
              }}
            >
              <Trash2 />
              Excluir
            </Button>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Salvando…" : "Salvar gasto"}
          </Button>
        </div>
      </form>
    </EditorShell>
  );
}
export function PackingEditor({
  item,
  save,
  remove,
  close,
  busy,
}: EditorProps & { item: PackingItem }): ReactElement {
  const [row, setRow] = useState(item);
  return (
    <EditorShell title="Item do checklist" close={close}>
      <form
        className="editor-form"
        onSubmit={(event) => {
          event.preventDefault();
          void save({ kind: "packing", row }).then((ok) => {
            if (ok) {
              close();
            }
            return ok;
          });
        }}
      >
        <Field label="Nome do item">
          <Input
            required
            value={row.title}
            onChange={(event) => {
              setRow({ ...row, title: event.target.value });
            }}
          />
        </Field>
        <SelectField
          label="Categoria"
          value={row.category}
          options={packingCategories}
          onChange={(category) => {
            setRow({ ...row, category });
          }}
        />
        <div className="form-grid">
          <Field label="Responsável">
            <Input
              value={row.responsible}
              onChange={(event) => {
                setRow({ ...row, responsible: event.target.value });
              }}
            />
          </Field>
          <Field label="Prazo">
            <Input
              type="date"
              value={row.deadline}
              onChange={(event) => {
                setRow({ ...row, deadline: event.target.value });
              }}
            />
          </Field>
        </div>
        <Field label="Observações">
          <Textarea
            value={row.notes}
            onChange={(event) => {
              setRow({ ...row, notes: event.target.value });
            }}
          />
        </Field>
        <div className="editor-footer">
          {item.title !== "" && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                if (window.confirm("Excluir este item?")) {
                  void remove("packing", row.id, row.revision).then((ok) => {
                    if (ok) {
                      close();
                    }
                    return ok;
                  });
                }
              }}
            >
              <Trash2 />
              Excluir
            </Button>
          )}
          <Button disabled={busy} type="submit">
            Salvar item
          </Button>
        </div>
      </form>
    </EditorShell>
  );
}
export function SettingsEditor({
  trip,
  save,
  close,
  busy,
  backup,
}: {
  trip: Trip;
  save: EditorProps["save"];
  close: () => void;
  busy: boolean;
  backup: () => void;
}): ReactElement {
  const [row, setRow] = useState(trip);
  return (
    <EditorShell title="Configurações da viagem" close={close}>
      <form
        className="editor-form"
        onSubmit={(event) => {
          event.preventDefault();
          void save({ kind: "trip", row }).then((ok) => {
            if (ok) {
              close();
            }
            return ok;
          });
        }}
      >
        <Field label="Título da viagem">
          <Input
            value={row.title}
            onChange={(event) => {
              setRow({ ...row, title: event.target.value });
            }}
          />
        </Field>
        <Field label="Destino">
          <Input
            value={row.destination}
            onChange={(event) => {
              setRow({ ...row, destination: event.target.value });
            }}
          />
        </Field>
        <Field label="Viajantes">
          <Input
            value={row.travelers.join(", ")}
            onChange={(event) => {
              setRow({
                ...row,
                travelers: event.target.value
                  .split(",")
                  .map((value) => value.trim())
                  .filter((value) => value !== ""),
              });
            }}
          />
        </Field>
        <div className="form-grid">
          <Field label="Data de início">
            <Input
              required
              type="date"
              value={row.start_date}
              onChange={(event) => {
                setRow({ ...row, start_date: event.target.value });
              }}
            />
          </Field>
          <Field label="Data de retorno">
            <Input
              required
              min={row.start_date}
              type="date"
              value={row.end_date}
              onChange={(event) => {
                setRow({ ...row, end_date: event.target.value });
              }}
            />
          </Field>
        </div>
        <label className="check-line">
          <input
            type="checkbox"
            checked={row.started}
            onChange={(event) => {
              setRow({ ...row, started: event.target.checked });
            }}
          />
          Viagem em andamento
        </label>
        <p className="text-sm text-muted-foreground">
          Atividades fora do período continuam salvas e reaparecem ao ampliar as datas.
        </p>
        <section className="editor-section">
          <h3>Orçamento por categoria</h3>
          <div className="form-grid">
            {expenseCategories.map((category) => (
              <Field key={category} label={`${category} (R$)`}>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.budgets[category] ?? 0}
                  onChange={(event) => {
                    setRow({
                      ...row,
                      budgets: { ...row.budgets, [category]: Number(event.target.value) },
                    });
                  }}
                />
              </Field>
            ))}
          </div>
        </section>
        <Button type="button" variant="outline" onClick={backup}>
          Exportar backup (JSON)
        </Button>
        <Button type="submit" disabled={busy}>
          Salvar configurações
        </Button>
      </form>
    </EditorShell>
  );
}
