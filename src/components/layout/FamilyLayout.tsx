"use client";

import { LayoutDashboard, Users, Bell, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/family/dashboard", label: "仪表盘", icon: LayoutDashboard },
  { href: "/family/elderly", label: "老人管理", icon: Users },
  { href: "/family/alerts", label: "告警", icon: Bell },
  { href: "/family/settings", label: "设置", icon: Settings },
];

export function FamilyLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <header className="sticky top-0 bg-white border-b border-[var(--color-soft-surface)] px-6 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <h1 className="text-lg font-semibold text-[var(--color-deep-ink)]">
            死了么 · 子女端
          </h1>
        </div>
      </header>
      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
        {children}
      </main>
      <nav className="sticky bottom-0 bg-white border-t border-[var(--color-soft-surface)] px-2 py-2">
        <ul className="flex justify-around items-center">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-[var(--radius-md)] transition-colors duration-200 ease-[var(--ease-standard)] ${
                    active
                      ? "text-[var(--color-morning-moss)]"
                      : "text-[var(--color-quiet-muted)]"
                  }`}
                >
                  <Icon size={20} strokeWidth={2} />
                  <span className="text-xs font-medium">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
