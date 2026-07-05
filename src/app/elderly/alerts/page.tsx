import { ElderlyLayout } from "@/components/layout/ElderlyLayout";
import { requireRole } from "@/lib/auth";
import { getAlertsForUser } from "@/lib/care-data";

export const dynamic = "force-dynamic";

export default async function ElderlyAlerts() {
  const user = await requireRole("elderly");
  const alerts = getAlertsForUser(user).filter((alert) => alert.status !== "resolved");

  return (
    <ElderlyLayout>
      <h1 className="mb-6 text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        消息
      </h1>
      {alerts.length === 0 ? (
        <p className="text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
          暂无消息
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {alerts.map((alert) => (
            <article key={alert.id} className="rounded-[var(--radius-lg)] bg-[var(--color-warm-amber-light)] p-4">
              <h2 className="text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
                安全提醒
              </h2>
              <p className="mt-2 text-[var(--font-size-elderly-body)] text-[var(--color-deep-ink)]">
                {alert.alertDate} 未记录打卡，子女端已收到提醒。
              </p>
            </article>
          ))}
        </div>
      )}
    </ElderlyLayout>
  );
}
