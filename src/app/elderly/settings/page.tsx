import { logout } from "@/app/auth/actions";
import { ElderlyLayout } from "@/components/layout/ElderlyLayout";
import { requireRole } from "@/lib/auth";
import { formatSelfCareLevel, getPrimaryElderlyForUser } from "@/lib/care-data";

export const dynamic = "force-dynamic";

export default async function ElderlySettings() {
  const user = await requireRole("elderly");
  const elderly = getPrimaryElderlyForUser(user);

  return (
    <ElderlyLayout>
      <h1 className="mb-6 text-[var(--font-size-elderly-display)] font-semibold text-[var(--color-deep-ink)]">
        设置
      </h1>
      <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
        <h2 className="text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)]">
          当前账号
        </h2>
        <p className="mt-3 text-[var(--font-size-elderly-body)] text-[var(--color-deep-ink)]">
          老人：{user.name}
        </p>
        <p className="text-[var(--font-size-elderly-body)] text-[var(--color-deep-ink)]">
          手机号：{user.phone}
        </p>
        {elderly ? (
          <p className="text-[var(--font-size-elderly-body)] text-[var(--color-deep-ink)]">
            自理能力：{formatSelfCareLevel(elderly.selfCareLevel)}
          </p>
        ) : null}
        <form action={logout} className="mt-6">
          <button
            type="submit"
            className="min-h-[var(--spacing-elderly-button)] w-full rounded-[var(--radius-lg)] bg-white px-4 text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-deep-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-morning-moss)]"
          >
            退出登录
          </button>
        </form>
      </section>
    </ElderlyLayout>
  );
}
