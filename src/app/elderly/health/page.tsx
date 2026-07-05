import { addHealthRecord } from "@/app/actions";
import { ElderlyLayout } from "@/components/layout/ElderlyLayout";
import { requireRole } from "@/lib/auth";
import { formatDisplayTime, getHealthRecords, getPrimaryElderlyForUser } from "@/lib/care-data";
import HealthSection from "@/components/HealthSection";

export const dynamic = "force-dynamic";

const inputClass =
  "min-h-[56px] rounded-[var(--radius-md)] bg-[var(--color-soft-surface)] px-4 text-[var(--font-size-elderly-body)] text-[var(--color-deep-ink)] placeholder:text-[var(--color-quiet-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-morning-moss)]";

export default async function ElderlyHealth() {
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);
  const records = elderly ? getHealthRecords(elderly.id) : [];
  const latest = records[0];

  return (
    <ElderlyLayout>
      <h1 className="mb-6 text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        健康数据
      </h1>

      <HealthSection records={records} />

      <div className="flex flex-col gap-4 mt-6">
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <p className="text-sm text-[var(--color-quiet-muted)]">血压</p>
          <p className="text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
            {latest?.bloodPressure ?? "暂无数据"}
          </p>
        </div>
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <p className="text-sm text-[var(--color-quiet-muted)]">心率</p>
          <p className="text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
            {latest?.heartRate ? `${latest.heartRate} 次/分` : "暂无数据"}
          </p>
        </div>
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <p className="text-sm text-[var(--color-quiet-muted)]">血糖</p>
          <p className="text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
            {latest?.bloodSugar ? `${latest.bloodSugar} mmol/L` : "暂无数据"}
          </p>
        </div>

        <form action={addHealthRecord} className="mt-4 flex flex-col gap-3">
          <h2 className="text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
            记录今天数据
          </h2>
          <input name="bloodPressure" placeholder="血压 例如 120/80" className={inputClass} />
          <input name="heartRate" inputMode="numeric" placeholder="心率" className={inputClass} />
          <input name="bloodSugar" inputMode="decimal" placeholder="血糖" className={inputClass} />
          <input name="notes" maxLength={80} placeholder="备注，可不填" className={inputClass} />
          <button
            type="submit"
            className="min-h-[var(--spacing-elderly-button)] rounded-[var(--radius-lg)] bg-[var(--color-morning-moss)] text-[var(--font-size-elderly-title)] font-semibold text-white"
          >
            保存健康数据
          </button>
        </form>

        <section className="mt-4">
          <h2 className="mb-3 text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
            最近记录
          </h2>
          <div className="flex flex-col gap-3">
            {records.map((record) => (
              <article key={record.id} className="rounded-[var(--radius-md)] bg-[var(--color-soft-surface)] p-4">
                <p className="text-[var(--font-size-elderly-body)] font-medium text-[var(--color-deep-ink)]">
                  {formatDisplayTime(record.recordedAt)}
                </p>
                <p className="text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
                  血压 {record.bloodPressure ?? "-"} · 心率 {record.heartRate ?? "-"} · 血糖 {record.bloodSugar ?? "-"}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </ElderlyLayout>
  );
}
