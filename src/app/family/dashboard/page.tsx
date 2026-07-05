import Link from "next/link";
import { FamilyLayout } from "@/components/layout/FamilyLayout";
import { requireRole } from "@/lib/auth";
import { formatDisplayTime, getDashboardViewForUser, serviceLabels } from "@/lib/care-data";
import { getBudgetForElderly } from "@/lib/budget-queries";

export const dynamic = "force-dynamic";

export default async function FamilyDashboard() {
  const user = await requireRole("family");
  const dashboard = getDashboardViewForUser(user);

  const budgetSection = dashboard ? getBudgetForElderly(dashboard.elderly.id) : null;

  if (!dashboard) {
    return (
      <FamilyLayout>
        <h1 className="mb-3 text-xl font-semibold text-[var(--color-deep-ink)]">监管仪表盘</h1>
        <p className="text-sm text-[var(--color-quiet-muted)]">
          当前账号还没有绑定老人。请注册老人账号后，在子女注册时填写老人手机号。
        </p>
      </FamilyLayout>
    );
  }

  return (
    <FamilyLayout>
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-[var(--color-deep-ink)]">
          监管仪表盘
        </h1>
        <p className="text-sm text-[var(--color-quiet-muted)]">
          当前关注：{dashboard.elderly.name} · {dashboard.elderly.phone}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <p className="text-sm text-[var(--color-quiet-muted)]">今日打卡状态</p>
          <p className={`text-lg font-semibold ${dashboard.todayCheckedIn ? "text-[var(--color-morning-moss)]" : "text-[var(--color-warm-amber-dark)]"}`}>
            {dashboard.todayCheckedIn ? "已打卡" : "未打卡"}
          </p>
          <p className="mt-1 text-sm text-[var(--color-quiet-muted)]">
            {dashboard.todayCheckedIn ? formatDisplayTime(dashboard.todayCheckinTime) : "等待老人确认安全"}
          </p>
        </div>
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <p className="text-sm text-[var(--color-quiet-muted)]">待处理告警</p>
          <p className="text-lg font-semibold text-[var(--color-deep-ink)]">
            {dashboard.pendingAlertCount}
          </p>
          <Link href="/family/alerts" className="mt-1 inline-block text-sm font-medium text-[var(--color-morning-moss)]">
            查看告警
          </Link>
        </div>
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <p className="text-sm text-[var(--color-quiet-muted)]">本月服务需求</p>
          <p className="text-lg font-semibold text-[var(--color-deep-ink)]">
            {dashboard.monthlyDemandTotal} 次
          </p>
          <p className="mt-1 text-sm text-[var(--color-quiet-muted)]">六类服务合计</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4">
        <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <h2 className="mb-3 text-base font-semibold text-[var(--color-deep-ink)]">服务需求分布</h2>
          <div className="flex flex-col gap-2">
            {dashboard.serviceDemands.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="text-[var(--color-deep-ink)]">{serviceLabels[item.serviceType]}</span>
                <strong className="text-[var(--color-deep-ink)]">{item.monthlyFrequency} 次</strong>
              </div>
            ))}
          </div>
        </section>

        {budgetSection && (
          <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
            <h2 className="mb-3 text-base font-semibold text-[var(--color-deep-ink)]">本月费用预算</h2>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm text-[var(--color-quiet-muted)]">已使用 / 上限</p>
                <p className={`text-lg font-semibold ${budgetSection.isOverBudget ? "text-[var(--color-warm-amber-dark)]" : "text-[var(--color-deep-ink)]"}`}>
                  {budgetSection.totalPrice} / {budgetSection.budgetLimit} 元
                </p>
              </div>
              <span className="text-sm text-[var(--color-quiet-muted)]">
                {budgetSection.budgetUsagePercent}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-white">
              <div
                className={`h-2 rounded-full ${budgetSection.budgetUsagePercent > 100 ? "bg-[var(--color-warm-amber)]" : "bg-[var(--color-morning-moss)]"}`}
                style={{ width: Math.min(budgetSection.budgetUsagePercent, 100) + "%" }}
              />
            </div>
          </section>
        )}

        <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
          <h2 className="mb-3 text-base font-semibold text-[var(--color-deep-ink)]">最新健康数据</h2>
          {dashboard.latestHealth ? (
            <div className="text-sm text-[var(--color-deep-ink)]">
              <p>血压：{dashboard.latestHealth.bloodPressure ?? "-"}</p>
              <p>心率：{dashboard.latestHealth.heartRate ?? "-"} 次/分</p>
              <p>血糖：{dashboard.latestHealth.bloodSugar ?? "-"} mmol/L</p>
              <p className="mt-2 text-[var(--color-quiet-muted)]">
                {formatDisplayTime(dashboard.latestHealth.recordedAt)}
              </p>
            </div>
          ) : (
            <p className="text-sm text-[var(--color-quiet-muted)]">暂无健康记录</p>
          )}
        </section>
      </div>
    </FamilyLayout>
  );
}
