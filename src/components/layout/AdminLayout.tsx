"use client";

import { LayoutDashboard, Users, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/admin", label: "数据总览", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "用户管理", icon: Users, exact: false },
  { href: "/admin/config", label: "系统配置", icon: Settings, exact: false },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* 侧边栏（桌面端） */}
      <aside className="hidden md:flex md:w-52 md:flex-col md:bg-white md:border-r md:border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-lg font-semibold text-gray-800">管理后台</h1>
          <p className="text-xs text-gray-400 mt-0.5">死了么 · 运营中心</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors " +
                  (active
                    ? "bg-[var(--color-morning-moss-light)] text-[var(--color-morning-moss)]"
                    : "text-gray-600 hover:bg-gray-100")
                }
              >
                <Icon size={18} strokeWidth={1.5} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-gray-200">
          <a
            href="/login"
            className="block px-3 py-2 text-sm text-gray-400 hover:text-gray-600"
          >
            ← 返回前台
          </a>
        </div>
      </aside>

      {/* 主区域 */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* 顶栏 */}
        <header className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-10">
          {/* 移动端导航 */}
          <div className="md:hidden flex gap-1">
            {navItems.map(({ href, label, exact }) => {
              const active = exact ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={
                    "px-3 py-1.5 text-xs rounded-md font-medium " +
                    (active
                      ? "bg-[var(--color-morning-moss-light)] text-[var(--color-morning-moss)]"
                      : "text-gray-500")
                  }
                >
                  {label}
                </Link>
              );
            })}
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <span className="text-sm text-gray-400">系统管理员</span>
            <form action="/auth/login" method="get">
              <button className="text-xs text-gray-400 hover:text-red-500" type="submit">
                退出
              </button>
            </form>
          </div>
        </header>

        {/* 页面内容 */}
        <main className="flex-1 p-4 md:p-6 max-w-5xl w-full">{children}</main>
      </div>
    </div>
  );
}
