import Link from "next/link";
import { FamilyLayout } from "@/components/layout/FamilyLayout";
import { requireRole } from "@/lib/auth";
import { formatSelfCareLevel, getBoundElderlyForFamily, getDashboardViewForElderly } from "@/lib/care-data";

export const dynamic = "force-dynamic";

export default async function FamilyElderlyList() {
  const user = await requireRole("family");
  const elderlyList = getBoundElderlyForFamily(user.id);

  return (
    <FamilyLayout>
      <h1 className="mb-6 text-xl font-semibold text-[var(--color-deep-ink)]">
        老人管理
      </h1>
      {elderlyList.length === 0 ? (
        <p className="text-sm text-[var(--color-quiet-muted)]">暂无绑定的老人信息</p>
      ) : (
        <div className="flex flex-col gap-3">
          {elderlyList.map((elderly) => {
            const dashboard = getDashboardViewForElderly(elderly.id);
            return (
              <Link
                key={elderly.id}
                href={`/family/elderly/${elderly.id}`}
                className="block rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4 transition-colors hover:bg-[var(--color-morning-moss-light)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--color-deep-ink)]">{elderly.name}</h2>
                    <p className="text-sm text-[var(--color-quiet-muted)]">
                      {formatSelfCareLevel(elderly.selfCareLevel)} · {elderly.phone}
                    </p>
                    <p className="mt-2 text-sm text-[var(--color-deep-ink)]">{elderly.address}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className={dashboard.todayCheckedIn ? "text-[var(--color-morning-moss)]" : "text-[var(--color-warm-amber-dark)]"}>
                      {dashboard.todayCheckedIn ? "今日已打卡" : "今日未打卡"}
                    </p>
                    <p className="text-[var(--color-quiet-muted)]">告警 {dashboard.pendingAlertCount}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </FamilyLayout>
  );
}
