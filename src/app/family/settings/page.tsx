import { logout } from "@/app/auth/actions";
import { bindElderlyByPhone } from "@/app/actions";
import { FamilyLayout } from "@/components/layout/FamilyLayout";
import { requireRole } from "@/lib/auth";
import { getBoundElderlyForFamily } from "@/lib/care-data";

export const dynamic = "force-dynamic";

export default async function FamilySettings() {
  const user = await requireRole("family");
  const elderlyList = getBoundElderlyForFamily(user.id);

  return (
    <FamilyLayout>
      <h1 className="mb-6 text-xl font-semibold text-[var(--color-deep-ink)]">
        设置
      </h1>
      <section className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
        <h2 className="text-base font-semibold text-[var(--color-deep-ink)]">当前账号</h2>
        <p className="mt-2 text-sm text-[var(--color-deep-ink)]">子女：{user.name}</p>
        <p className="text-sm text-[var(--color-deep-ink)]">
          绑定老人：{elderlyList.length > 0 ? elderlyList.map((elderly) => elderly.name).join("、") : "暂无"}
        </p>
        <form action={bindElderlyByPhone} className="mt-4 flex flex-col gap-2">
          <input
            name="elderlyPhone"
            placeholder="输入老人手机号绑定"
            className="min-h-[40px] flex-1 rounded-[var(--radius-md)] bg-white px-3 text-sm text-[var(--color-deep-ink)] placeholder:text-[var(--color-quiet-muted)]"
          />
          <button
            type="submit"
            className="min-h-[40px] rounded-[var(--radius-md)] bg-[var(--color-morning-moss)] px-3 text-sm font-semibold text-white"
          >
            绑定老人
          </button>
        </form>
        <form action={logout} className="mt-4">
          <button type="submit" className="min-h-[40px] rounded-[var(--radius-md)] bg-white px-3 text-sm font-semibold text-[var(--color-deep-ink)]">
            退出登录
          </button>
        </form>
      </section>
    </FamilyLayout>
  );
}
