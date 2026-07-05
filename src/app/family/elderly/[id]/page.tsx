import { notFound } from "next/navigation";
import { FamilyLayout } from "@/components/layout/FamilyLayout";
import { requireRole } from "@/lib/auth";
import {
  formatDisplayTime,
  formatSelfCareLevel,
  getBoundElderlyForFamily,
  getCheckinHistory,
  getDashboardViewForElderly,
  getHealthRecords,
  serviceLabels,
} from "@/lib/care-data";
import HealthSection from "@/components/HealthSection";

export const dynamic = "force-dynamic";

export default async function FamilyElderlyDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("family");
  const { id } = await params;
  const allowed = getBoundElderlyForFamily(user.id).some((elderly) => elderly.id === id);
  if (!allowed) notFound();

  const dashboard = getDashboardViewForElderly(id);
  const healthRecords = getHealthRecords(id);
  const checkins = getCheckinHistory(id);

  return (
    <FamilyLayout>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[var(--color-deep-ink)]">
          {dashboard.elderly.name}
        </h1>
        <p className="text-sm text-[var(--color-quiet-muted)]">
          {formatSelfCareLevel(dashboard.elderly.selfCareLevel)} · {dashboard.elderly.address}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <h2 className="mb-3 text-base font-semibold text-[var(--color-deep-ink)]">最近打卡</h2>
          <div className="flex flex-col gap-2">
            {checkins.length === 0 ? (
              <p className="text-sm text-[var(--color-quiet-muted)]">暂无打卡记录</p>
            ) : (
              checkins.map((item) => (
                <p key={item.checkinDate} className="text-sm text-[var(--color-deep-ink)]">
                  {item.checkinDate} · {formatDisplayTime(item.checkinTime)}
                </p>
              ))
            )}
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <h2 className="mb-3 text-base font-semibold text-[var(--color-deep-ink)]">本月服务</h2>
          <div className="flex flex-col gap-2">
            {dashboard.serviceDemands.map((item) => (
              <div key={item.id} className="flex justify-between text-sm text-[var(--color-deep-ink)]">
                <span>{serviceLabels[item.serviceType]}</span>
                <strong>{item.monthlyFrequency} 次</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <h2 className="mb-3 text-base font-semibold text-[var(--color-deep-ink)]">健康趋势</h2>
          <HealthSection records={healthRecords} />
        </section>

        <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <h2 className="mb-3 text-base font-semibold text-[var(--color-deep-ink)]">健康记录</h2>
          <div className="grid grid-cols-1 gap-3">
            {healthRecords.map((record) => (
              <article key={record.id} className="rounded-[var(--radius-md)] bg-white p-3 text-sm text-[var(--color-deep-ink)]">
                <p className="font-medium">{formatDisplayTime(record.recordedAt)}</p>
                <p>血压 {record.bloodPressure ?? "-"} · 心率 {record.heartRate ?? "-"} · 血糖 {record.bloodSugar ?? "-"}</p>
                {record.notes ? <p className="mt-1 text-[var(--color-quiet-muted)]">{record.notes}</p> : null}
              </article>
            ))}
          </div>
        </section>
      </div>
    </FamilyLayout>
  );
}
