"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sqlite } from "@/db";
import { requireRole } from "@/lib/auth";
import {
  type ServiceType,
  currentMonthKey,
  ensureCurrentMonthDemandRows,
  ensureDemoData,
  getBoundElderlyForFamily,
  getPrimaryElderlyForUser,
  todayKey,
} from "@/lib/care-data";

const serviceTypeSchema = z.enum(["emergency", "meal", "bath", "rehab", "nursing", "daycare"]);
const alertStatusSchema = z.enum(["confirmed", "resolved"]);

export async function checkInToday() {
  ensureDemoData();
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);
  if (!elderly) return;
  const date = todayKey();
  const now = unixNow();
  const existing = sqlite
    .prepare("select id from daily_checkins where elderly_id = ? and checkin_date = ?")
    .get(elderly.id, date) as { id: string } | undefined;

  if (existing) {
    sqlite
      .prepare("update daily_checkins set checkin_time = ?, source = 'manual' where id = ?")
      .run(now, existing.id);
  } else {
    sqlite
      .prepare(
        "insert into daily_checkins (id, elderly_id, checkin_date, checkin_time, source) values (?, ?, ?, ?, 'manual')",
      )
      .run(`checkin-${elderly.id}-${date}`, elderly.id, date, now);
  }

  revalidatePath("/elderly/checkin");
  revalidatePath("/family/dashboard");
}

export async function updateServiceDemand(formData: FormData) {
  ensureDemoData();
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);
  if (!elderly) return;
  const serviceType = serviceTypeSchema.parse(formData.get("serviceType")) as ServiceType;
  const action = z.enum(["increase", "decrease"]).parse(formData.get("intent"));
  const month = currentMonthKey();
  ensureCurrentMonthDemandRows(elderly.id);

  const delta = action === "increase" ? 1 : -1;
  sqlite
    .prepare(
      "update service_demands set monthly_frequency = max(0, monthly_frequency + ?) where elderly_id = ? and service_type = ? and month = ?",
    )
    .run(delta, elderly.id, serviceType, month);

  revalidatePath("/elderly/services");
  revalidatePath("/family/dashboard");
}

export async function addHealthRecord(formData: FormData) {
  ensureDemoData();
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);
  if (!elderly) return;
  const parsed = z
    .object({
      bloodPressure: z.string().trim().regex(/^\d{2,3}\/\d{2,3}$/).optional().or(z.literal("")),
      heartRate: z.coerce.number().int().min(30).max(220).optional().or(z.literal("")),
      bloodSugar: z.coerce.number().min(1).max(30).optional().or(z.literal("")),
      temperature: z.coerce.number().min(34).max(42).optional().or(z.literal("")),
      weight: z.coerce.number().min(20).max(180).optional().or(z.literal("")),
      notes: z.string().trim().max(80).optional(),
    })
    .parse({
      bloodPressure: formData.get("bloodPressure") ?? "",
      heartRate: formData.get("heartRate") ?? "",
      bloodSugar: formData.get("bloodSugar") ?? "",
      temperature: formData.get("temperature") ?? "",
      weight: formData.get("weight") ?? "",
      notes: formData.get("notes") ?? "",
    });

  sqlite
    .prepare(
      "insert into health_records (id, elderly_id, blood_pressure, heart_rate, blood_sugar, temperature, weight, notes, recorded_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      `health-${elderly.id}-${Date.now()}`,
      elderly.id,
      parsed.bloodPressure || null,
      parsed.heartRate || null,
      parsed.bloodSugar || null,
      parsed.temperature || null,
      parsed.weight || null,
      parsed.notes || null,
      unixNow(),
    );

  revalidatePath("/elderly/health");
  revalidatePath("/family/dashboard");
}

export async function updateAlertStatus(formData: FormData) {
  ensureDemoData();
  const user = await requireRole("family");
  const alertId = z.string().min(1).parse(formData.get("alertId"));
  const status = alertStatusSchema.parse(formData.get("status"));
  const now = unixNow();
  const allowedElderlyIds = getBoundElderlyForFamily(user.id).map((item) => item.id);
  if (allowedElderlyIds.length === 0) return;
  const placeholders = allowedElderlyIds.map(() => "?").join(", ");

  sqlite
    .prepare(
      `update alerts set status = ?, resolved_by = ?, resolved_at = ?, notes = ? where id = ? and elderly_id in (${placeholders})`,
    )
    .run(
      status,
      status === "resolved" ? user.id : null,
      status === "resolved" ? now : null,
      status === "resolved" ? "子女已确认并处理" : "子女已确认，正在联系老人",
      alertId,
      ...allowedElderlyIds,
    );

  revalidatePath("/family/alerts");
  revalidatePath("/family/dashboard");
}

export async function bindElderlyByPhone(formData: FormData) {
  ensureDemoData();
  const user = await requireRole("family");
  const phone = z.string().trim().min(6).max(20).parse(formData.get("elderlyPhone"));
  const elderly = sqlite
    .prepare(
      `select elderly_profiles.id
       from elderly_profiles
       inner join users on users.id = elderly_profiles.user_id
       where users.phone = ?`,
    )
    .get(phone) as { id: string } | undefined;

  if (!elderly) return;

  const existing = sqlite
    .prepare("select id from family_bindings where family_user_id = ? and elderly_id = ?")
    .get(user.id, elderly.id);
  if (!existing) {
    sqlite
      .prepare("insert into family_bindings (id, family_user_id, elderly_id, created_at) values (?, ?, ?, ?)")
      .run(`binding-${Date.now()}-${user.id}`, user.id, elderly.id, unixNow());
  }

  revalidatePath("/family/settings");
  revalidatePath("/family/dashboard");
  revalidatePath("/family/elderly");
}

function unixNow() {
  return Math.floor(Date.now() / 1000);
}
