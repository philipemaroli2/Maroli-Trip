import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { activitySchema, expenseSchema, packingSchema, tripSchema, saveSchema } from "./trip-model";
import type { TripData } from "./trip-model";

interface UnlockResult {
  ok: boolean;
  message: string;
}

export const unlockTrip = createServerFn({ method: "POST" })
  .validator(z.object({ code: z.string().max(100), remember: z.boolean() }))
  .handler(async ({ data }): Promise<UnlockResult> => {
    const { gateSession, passwordMatches } = await import("./gate.server");
    const session = await gateSession();
    if ((session.data.retryAt ?? 0) > Date.now()) {
      return { ok: false, message: "Aguarde um minuto antes de tentar novamente." };
    }
    const expected = process.env["SITE_PASSWORD"];
    if (expected === undefined) {
      throw new Error("O código de acesso ainda não foi configurado.");
    }
    if (!passwordMatches(data.code, expected)) {
      const attempts = (session.data.attempts ?? 0) + 1;
      await session.update({ attempts, retryAt: attempts >= 5 ? Date.now() + 60_000 : 0 });
      return { ok: false, message: "Código incorreto. Confira e tente novamente." };
    }
    await session.update({
      unlocked: true,
      expires: Date.now() + (data.remember ? 30 : 0.5) * 86_400_000,
      attempts: 0,
      retryAt: 0,
    });
    return { ok: true, message: "" };
  });
export const lockTrip = createServerFn({ method: "POST" }).handler(async (): Promise<void> => {
  const { gateSession } = await import("./gate.server");
  await (await gateSession()).clear();
});
export const getTrip = createServerFn({ method: "GET" }).handler(
  async (): Promise<TripData | null> => {
    const { gateSession } = await import("./gate.server");
    const session = await gateSession();
    if (session.data.unlocked !== true || (session.data.expires ?? 0) < Date.now()) {
      return null;
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [trip, activities, expenses, packing] = await Promise.all([
      supabaseAdmin.from("trips").select("*").eq("id", "arraial").single(),
      supabaseAdmin
        .from("activities")
        .select("*")
        .eq("trip_id", "arraial")
        .order("day")
        .order("start_time")
        .limit(1000),
      supabaseAdmin.from("expenses").select("*").eq("trip_id", "arraial").order("day").limit(1000),
      supabaseAdmin
        .from("packing_items")
        .select("*")
        .eq("trip_id", "arraial")
        .order("category")
        .order("title")
        .limit(1000),
    ]);
    if (
      trip.error !== null ||
      activities.error !== null ||
      expenses.error !== null ||
      packing.error !== null
    ) {
      throw new Error("Não foi possível carregar a viagem. Tente novamente.");
    }
    return {
      trip: tripSchema.parse(trip.data),
      activities: z.array(activitySchema).parse(activities.data),
      expenses: z.array(expenseSchema).parse(expenses.data),
      packing: z.array(packingSchema).parse(packing.data),
    };
  },
);
export const saveRecord = createServerFn({ method: "POST" })
  .validator(saveSchema)
  .handler(async ({ data }): Promise<void> => {
    const { requireGate } = await import("./gate.server");
    await requireGate();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table =
      data.kind === "activity"
        ? "activities"
        : data.kind === "expense"
          ? "expenses"
          : data.kind === "packing"
            ? "packing_items"
            : "trips";
    const existing = await supabaseAdmin
      .from(table)
      .select("id,revision")
      .eq("id", data.row.id)
      .maybeSingle();
    if (existing.error !== null) {
      throw new Error("Não foi possível salvar. Tente novamente.");
    }
    if (existing.data !== null && existing.data.revision !== data.row.revision) {
      throw new Error(
        "Este item foi alterado no outro aparelho. Feche e abra novamente para atualizar.",
      );
    }
    // Each discriminated branch preserves the generated table's typed insert contract.
    let errorMessage: string | null = null;
    let affected = 0;
    if (data.kind === "activity") {
      const row = { ...data.row, revision: data.row.revision + 1 };
      const result =
        existing.data === null
          ? await supabaseAdmin.from("activities").insert(row).select("id")
          : await supabaseAdmin
              .from("activities")
              .update(row)
              .eq("id", row.id)
              .eq("revision", data.row.revision)
              .select("id");
      errorMessage = result.error?.message ?? null;
      affected = result.data?.length ?? 0;
    }
    if (data.kind === "expense") {
      const row = { ...data.row, revision: data.row.revision + 1 };
      const result =
        existing.data === null
          ? await supabaseAdmin.from("expenses").insert(row).select("id")
          : await supabaseAdmin
              .from("expenses")
              .update(row)
              .eq("id", row.id)
              .eq("revision", data.row.revision)
              .select("id");
      errorMessage = result.error?.message ?? null;
      affected = result.data?.length ?? 0;
    }
    if (data.kind === "packing") {
      const row = { ...data.row, revision: data.row.revision + 1 };
      const result =
        existing.data === null
          ? await supabaseAdmin.from("packing_items").insert(row).select("id")
          : await supabaseAdmin
              .from("packing_items")
              .update(row)
              .eq("id", row.id)
              .eq("revision", data.row.revision)
              .select("id");
      errorMessage = result.error?.message ?? null;
      affected = result.data?.length ?? 0;
    }
    if (data.kind === "trip") {
      const row = { ...data.row, revision: data.row.revision + 1 };
      const result = await supabaseAdmin
        .from("trips")
        .update(row)
        .eq("id", row.id)
        .eq("revision", data.row.revision)
        .select("id");
      errorMessage = result.error?.message ?? null;
      affected = result.data?.length ?? 0;
    }
    if (errorMessage !== null || affected === 0) {
      throw new Error(
        "Não foi possível salvar: o item pode ter sido alterado em outro aparelho. Atualize e tente novamente.",
      );
    }
  });
export const deleteRecord = createServerFn({ method: "POST" })
  .validator(
    z.object({
      kind: z.enum(["activity", "expense", "packing"]),
      id: z.string(),
      revision: z.number().int(),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    const { requireGate } = await import("./gate.server");
    await requireGate();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table =
      data.kind === "activity"
        ? "activities"
        : data.kind === "expense"
          ? "expenses"
          : "packing_items";
    const result = await supabaseAdmin
      .from(table)
      .delete()
      .eq("id", data.id)
      .eq("trip_id", "arraial")
      .eq("revision", data.revision)
      .select("id");
    if (result.error !== null || result.data.length === 0) {
      throw new Error("Não foi possível excluir. Atualize e tente novamente.");
    }
  });
