import { updateServiceDemand } from "@/app/actions";
import { ElderlyLayout } from "@/components/layout/ElderlyLayout";
import { requireRole } from "@/lib/auth";
import { getPrimaryElderlyForUser, getServiceDemands, serviceLabels } from "@/lib/care-data";
import { Bath, HandHeart, HeartPulse, Siren, Sun, UtensilsCrossed } from "lucide-react";

export const dynamic = "force-dynamic";

const services = [
  { type: "meal", icon: UtensilsCrossed, desc: "每日送餐上门" },
  { type: "bath", icon: Bath, desc: "协助洗澡护理" },
  { type: "rehab", icon: HeartPulse, desc: "康复训练指导" },
  { type: "nursing", icon: HandHeart, desc: "专业护理到家" },
  { type: "daycare", icon: Sun, desc: "日间托管服务" },
  { type: "emergency", icon: Siren, desc: "24小时紧急响应" },
] as const;

export default async function ElderlyServices() {
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);
  const demands = elderly ? getServiceDemands(elderly.id) : [];
  const demandMap = new Map(demands.map((item) => [item.serviceType, item.monthlyFrequency]));

  return (
    <ElderlyLayout>
      <h1 className="mb-3 text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        服务需求
      </h1>
      <p className="mb-6 text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
        点“需要”记录本月预计使用次数，子女端会同步看到统计。
      </p>
      <div className="grid grid-cols-1 gap-4">
        {services.map(({ type, icon: Icon, desc }) => (
          <section
            key={type}
            className="flex flex-col gap-3 rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4"
          >
            <div className="flex items-center gap-3">
              <Icon size={32} strokeWidth={2} className="text-[var(--color-morning-moss)]" />
              <div>
                <h2 className="text-[var(--font-size-elderly-body)] font-semibold text-[var(--color-deep-ink)]">
                  {serviceLabels[type]}
                </h2>
                <p className="text-sm text-[var(--color-quiet-muted)]">{desc}</p>
              </div>
            </div>
            <strong className="text-[var(--font-size-elderly-title)] text-[var(--color-deep-ink)]">
              {demandMap.get(type) ?? 0} 次/月
            </strong>
            <form action={updateServiceDemand} className="flex items-center gap-2">
              <input type="hidden" name="serviceType" value={type} />
              <button
                type="submit"
                name="intent"
                value="decrease"
                className="min-h-[48px] min-w-[48px] rounded-[var(--radius-md)] bg-white text-xl font-semibold text-[var(--color-deep-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-morning-moss)]"
                aria-label={`减少${serviceLabels[type]}需求`}
              >
                -
              </button>
              <button
                type="submit"
                name="intent"
                value="increase"
                className="min-h-[48px] flex-1 rounded-[var(--radius-md)] bg-[var(--color-morning-moss)] px-4 text-[var(--font-size-elderly-body)] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-morning-moss)]"
              >
                需要
              </button>
            </form>
          </section>
        ))}
      </div>
    </ElderlyLayout>
  );
}
