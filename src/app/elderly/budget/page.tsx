import { ElderlyLayout } from "@/components/layout/ElderlyLayout";
import { requireRole } from "@/lib/auth";
import { getBudgetForCurrentUser } from "@/lib/budget-queries";

export const dynamic = "force-dynamic";

export default async function ElderlyBudgetPage() {
  const user = await requireRole("elderly");
  const budget = getBudgetForCurrentUser(user);

  return (
    <ElderlyLayout>
      <h1 className="mb-6 text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        费用预算
      </h1>

      {!budget ? (
        <p className="text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
          暂无数据
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {/* 预算上限 */}
          <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
            <p className="text-sm text-[var(--color-quiet-muted)]">本月预算上限</p>
            <p className="text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
              {budget.budgetLimit} 元
            </p>
            <p className="text-sm text-[var(--color-quiet-muted)]">
              月收入 {budget.monthlyIncome} 元
            </p>
          </div>

          {/* 已使用金额 */}
          <div
            className={
              "rounded-[var(--radius-lg)] p-4 " +
              (budget.isOverBudget
                ? "bg-[var(--color-warm-amber-light)]"
                : "bg-[var(--color-soft-surface)]")
            }
          >
            <p className="text-sm text-[var(--color-quiet-muted)]">本月已使用</p>
            <p className="text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
              {budget.totalPrice} 元
            </p>
            <p className="text-sm text-[var(--color-quiet-muted)]">
              已使用 {budget.budgetUsagePercent}%
              {budget.isOverBudget ? " · 已超出预算！" : " · 在预算范围内"}
            </p>
            {/* 进度条 */}
            <div className="mt-2 h-4 w-full rounded-full bg-white">
              <div
                className={
                  "h-4 rounded-full transition-all " +
                  (budget.budgetUsagePercent > 100
                    ? "bg-[var(--color-warm-amber)]"
                    : "bg-[var(--color-morning-moss)]")
                }
                style={{
                  width: Math.min(budget.budgetUsagePercent, 100) + "%",
                }}
              />
            </div>
          </div>

          {/* 费用明细 */}
          <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
            <h2 className="mb-3 text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
              服务费用明细
            </h2>
            <div className="flex flex-col gap-3">
              {budget.items
                .filter((item) => item.frequency > 0)
                .map((item) => (
                  <div
                    key={item.serviceType}
                    className="flex items-center justify-between border-b border-white pb-2 last:border-0"
                  >
                    <span className="text-[var(--font-size-elderly-body)] text-[var(--color-deep-ink)]">
                      {item.serviceName}
                    </span>
                    <span className="text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
                      {item.frequency}次 × {item.unitPrice}元 = {item.subtotalPrice}元
                    </span>
                  </div>
                ))}
              {budget.items.every((i) => i.frequency === 0) && (
                <p className="text-[var(--font-size-elderly-body)] text-[var(--color-quiet-muted)]">
                  暂未登记服务需求
                </p>
              )}
            </div>
          </div>

          {/* 总成本信息 */}
          <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
            <p className="text-sm text-[var(--color-quiet-muted)]">
              服务总成本（政府/机构承担）
            </p>
            <p className="text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
              {budget.totalCost} 元/月
            </p>
          </div>
        </div>
      )}
    </ElderlyLayout>
  );
}
