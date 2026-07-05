"use client";

import { Home, Heart, UtensilsCrossed, Bell, Settings, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/elderly/checkin", label: "打卡", icon: Home },
  { href: "/elderly/services", label: "服务", icon: Heart },
  { href: "/elderly/health", label: "健康", icon: UtensilsCrossed },
  { href: "/elderly/budget", label: "费用", icon: Wallet },
  { href: "/elderly/alerts", label: "消息", icon: Bell },
  { href: "/elderly/settings", label: "设置", icon: Settings },
];

export function ElderlyLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
        {children}
      </main>
      <nav className="sticky bottom-0 bg-white border-t border-[var(--color-soft-surface)] px-2 py-2 safe-area-bottom">
        <ul className="flex justify-around items-center">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex flex-col items-center gap-1 px-2 py-2 rounded-[var(--radius-md)] transition-colors duration-200 ease-[var(--ease-standard)] min-h-[var(--spacing-elderly-touch)] min-w-[var(--spacing-elderly-touch)] ${
                    active
                      ? "text-[var(--color-morning-moss)] bg-[var(--color-morning-moss-light)]"
                      : "text-[var(--color-quiet-muted)]"
                  }`}
                >
                  <Icon size={28} strokeWidth={2.5} />
                  <span className="text-base font-medium">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
