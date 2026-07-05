import { sqlite } from "@/db";
import { ElderlyLayout } from "@/components/layout/ElderlyLayout";
import { requireRole } from "@/lib/auth";
import { getPrimaryElderlyForUser, todayKey } from "@/lib/care-data";
import { CheckinClient } from "./CheckinClient";

export const dynamic = "force-dynamic";

export default async function ElderlyCheckin() {
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);
  const checkin = elderly
    ? (sqlite
        .prepare("select checkin_time as checkinTime from daily_checkins where elderly_id = ? and checkin_date = ?")
        .get(elderly.id, todayKey()) as { checkinTime: number | null } | undefined)
    : undefined;

  return (
    <ElderlyLayout>
      <CheckinClient
        initialCheckedIn={Boolean(checkin?.checkinTime)}
        initialTime={checkin?.checkinTime ? formatTime(checkin.checkinTime) : ""}
      />
    </ElderlyLayout>
  );
}

function formatTime(timestamp: number): string {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp * 1000));
}
