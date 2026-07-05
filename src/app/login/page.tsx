import Link from "next/link";
import { login, loginDemoElderly, loginDemoFamily } from "@/app/auth/actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-deep-ink)]">登录</h1>
          <p className="mt-2 text-base text-[var(--color-quiet-muted)]">进入老人端或子女端继续管理。</p>
        </div>
        {error ? (
          <p className="rounded-[var(--radius-md)] bg-[var(--color-warm-amber-light)] p-3 text-sm text-[var(--color-deep-ink)]">
            {error}
          </p>
        ) : null}
        <form action={login} className="flex flex-col gap-3">
          <input name="phone" placeholder="手机号" className={inputClass} />
          <input name="password" type="password" placeholder="密码" className={inputClass} />
          <button type="submit" className={primaryButtonClass}>登录</button>
        </form>
        <div className="grid grid-cols-2 gap-2">
          <form action={loginDemoElderly}>
            <button type="submit" className={secondaryButtonClass}>老人演示</button>
          </form>
          <form action={loginDemoFamily}>
            <button type="submit" className={secondaryButtonClass}>子女演示</button>
          </form>
        </div>
        <Link href="/register" className="text-center text-sm font-medium text-[var(--color-morning-moss)]">
          还没有账号，去注册
        </Link>
      </div>
    </main>
  );
}

const inputClass =
  "min-h-[48px] rounded-[var(--radius-md)] bg-[var(--color-soft-surface)] px-4 text-base text-[var(--color-deep-ink)] placeholder:text-[var(--color-quiet-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-morning-moss)]";
const primaryButtonClass =
  "min-h-[48px] rounded-[var(--radius-md)] bg-[var(--color-morning-moss)] px-4 text-base font-semibold text-white";
const secondaryButtonClass =
  "min-h-[44px] w-full rounded-[var(--radius-md)] bg-[var(--color-soft-surface)] px-3 text-sm font-semibold text-[var(--color-deep-ink)]";
