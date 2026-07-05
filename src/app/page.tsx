import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();
  const primaryHref = user?.role === "elderly" ? "/elderly/checkin" : "/family/dashboard";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4">
      <div className="text-center">
        <h1 className="mb-2 text-3xl font-semibold text-[var(--color-deep-ink)]">
          死了么
        </h1>
        <p className="text-[var(--color-quiet-muted)]">
          老人养老服务需求统计与健康管理平台
        </p>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-4">
        {user ? (
          <Link
            href={primaryHref}
            className="flex min-h-[var(--spacing-elderly-button)] items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-morning-moss)] text-[var(--font-size-elderly-title)] font-semibold text-white transition-all duration-200 ease-[var(--ease-standard)] hover:bg-[var(--color-morning-moss-dark)] hover:shadow-[var(--shadow-hover)] active:scale-95"
          >
            进入{user.role === "elderly" ? "老人端" : "子女端"}
          </Link>
        ) : (
          <>
            <Link
              href="/login"
              className="flex min-h-[var(--spacing-elderly-button)] items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-morning-moss)] text-[var(--font-size-elderly-title)] font-semibold text-white transition-all duration-200 ease-[var(--ease-standard)] hover:bg-[var(--color-morning-moss-dark)] hover:shadow-[var(--shadow-hover)] active:scale-95"
            >
              登录
            </Link>
            <Link
              href="/register"
              className="flex min-h-[48px] items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] text-base font-semibold text-[var(--color-deep-ink)] transition-all duration-200 ease-[var(--ease-standard)] hover:bg-[var(--color-morning-moss-light)] active:scale-95"
            >
              注册
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
