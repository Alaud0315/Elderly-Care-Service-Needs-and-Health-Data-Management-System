import Link from "next/link";
import { register } from "@/app/auth/actions";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-deep-ink)]">注册账号</h1>
          <p className="mt-2 text-base text-[var(--color-quiet-muted)]">
            老人注册后可打卡和记录服务需求；子女注册后可通过老人手机号绑定查看。
          </p>
        </div>
        {error ? (
          <p className="rounded-[var(--radius-md)] bg-[var(--color-warm-amber-light)] p-3 text-sm text-[var(--color-deep-ink)]">
            {error}
          </p>
        ) : null}
        <form action={register} className="grid grid-cols-1 gap-3">
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            账号类型
            <select name="role" className={inputClass} defaultValue="elderly">
              <option value="elderly">老人</option>
              <option value="family">子女</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            姓名
            <input name="name" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            手机号
            <input name="phone" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            密码
            <input name="password" type="password" className={inputClass} placeholder="至少 8 位" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            自理能力
            <select name="selfCareLevel" className={inputClass} defaultValue="self_care">
              <option value="self_care">自理</option>
              <option value="semi_dependent">半自理</option>
              <option value="dependent">失能</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            月收入
            <input name="monthlyIncome" inputMode="decimal" className={inputClass} placeholder="老人账号填写" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            地址
            <input name="address" className={inputClass} placeholder="老人账号填写" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            紧急联系人
            <input name="emergencyContact" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            紧急联系电话
            <input name="emergencyPhone" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[var(--color-deep-ink)]">
            绑定老人手机号
            <input name="elderlyPhone" className={inputClass} placeholder="子女账号填写，可稍后设置" />
          </label>
          <button
            type="submit"
            className="min-h-[48px] rounded-[var(--radius-md)] bg-[var(--color-morning-moss)] px-4 text-base font-semibold text-white"
          >
            注册并进入
          </button>
        </form>
        <Link href="/login" className="text-center text-sm font-medium text-[var(--color-morning-moss)]">
          已有账号，去登录
        </Link>
      </div>
    </main>
  );
}

const inputClass =
  "min-h-[48px] rounded-[var(--radius-md)] bg-[var(--color-soft-surface)] px-4 text-base text-[var(--color-deep-ink)] placeholder:text-[var(--color-quiet-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-morning-moss)]";
