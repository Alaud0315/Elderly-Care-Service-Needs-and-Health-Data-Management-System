"use server";

import { revalidatePath } from "next/cache";
import { sqlite } from "@/db";
import { requireRole } from "@/lib/auth";
import { ensureDemoData, getPrimaryElderlyForUser, todayKey } from "@/lib/care-data";

function formatTime(timestamp: number): string {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp * 1000));
}

export async function getTodayCheckin() {
  ensureDemoData();
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);
  if (!elderly) return { checkedIn: false };
  const result = sqlite
    .prepare("select checkin_time as checkinTime from daily_checkins where elderly_id = ? and checkin_date = ?")
    .get(elderly.id, todayKey()) as { checkinTime: number | null } | undefined;

  if (!result?.checkinTime) {
    return { checkedIn: false };
  }

  return {
    checkedIn: true,
    time: formatTime(result.checkinTime),
  };
}

export async function submitCheckin() {
  ensureDemoData();
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);
  if (!elderly) return { success: false, error: true };
  const today = todayKey();
  const now = Math.floor(Date.now() / 1000);
  const existing = sqlite
    .prepare("select id, checkin_time as checkinTime from daily_checkins where elderly_id = ? and checkin_date = ?")
    .get(elderly.id, today) as { id: string; checkinTime: number | null } | undefined;

  if (existing) {
    sqlite
      .prepare("update daily_checkins set checkin_time = ?, source = 'manual' where id = ?")
      .run(now, existing.id);

    revalidatePath("/elderly/checkin");
    revalidatePath("/family/dashboard");
    return { success: true, time: formatTime(now), alreadyCheckedIn: true };
  }

  sqlite
    .prepare(
      "insert into daily_checkins (id, elderly_id, checkin_date, checkin_time, source) values (?, ?, ?, ?, 'manual')",
    )
    .run(`checkin-${elderly.id}-${today}`, elderly.id, today, now);

  revalidatePath("/elderly/checkin");
  revalidatePath("/family/dashboard");
  return { success: true, time: formatTime(now) };
}
