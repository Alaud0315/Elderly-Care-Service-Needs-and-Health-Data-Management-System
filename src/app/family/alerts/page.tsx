import { updateAlertStatus } from "@/app/actions";
import { FamilyLayout } from "@/components/layout/FamilyLayout";
import { requireRole } from "@/lib/auth";
import { getAlertsForUser } from "@/lib/care-data";

export const dynamic = "force-dynamic";

const statusLabel = {
  pending: "待处理",
  confirmed: "已确认",
  resolved: "已解决",
};

export default async function FamilyAlerts() {
  const user = await requireRole("family");
  const alerts = getAlertsForUser(user);

  return (
    <FamilyLayout>
      <h1 className="mb-6 text-xl font-semibold text-[var(--color-deep-ink)]">
        告警列表
      </h1>
      {alerts.length === 0 ? (
        <p className="text-sm text-[var(--color-quiet-muted)]">暂无告警</p>
      ) : (
        <div className="flex flex-col gap-3">
          {alerts.map((alert) => (
            <article key={alert.id} className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-base font-semibold text-[var(--color-deep-ink)]">
                    {alert.elderlyName} 未打卡
                  </p>
                  <p className="text-sm text-[var(--color-quiet-muted)]">
                    日期：{alert.alertDate} · 状态：{statusLabel[alert.status]}
                  </p>
                  {alert.notes ? (
                    <p className="mt-1 text-sm text-[var(--color-deep-ink)]">{alert.notes}</p>
                  ) : null}
                </div>
                {alert.status !== "resolved" ? (
                  <form action={updateAlertStatus} className="flex gap-2">
                    <input type="hidden" name="alertId" value={alert.id} />
                    {alert.status === "pending" ? (
                      <button
                        type="submit"
                        name="status"
                        value="confirmed"
                        className="min-h-[40px] rounded-[var(--radius-md)] bg-white px-3 text-sm font-medium text-[var(--color-deep-ink)]"
                      >
                        已联系
                      </button>
                    ) : null}
                    <button
                      type="submit"
                      name="status"
                      value="resolved"
                      className="min-h-[40px] rounded-[var(--radius-md)] bg-[var(--color-morning-moss)] px-3 text-sm font-medium text-white"
                    >
                      标记解决
                    </button>
                  </form>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </FamilyLayout>
  );
}
