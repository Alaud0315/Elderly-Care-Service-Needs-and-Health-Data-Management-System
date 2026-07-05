import { sqlite } from "@/db";
import { AdminLayout } from "@/components/layout/AdminLayout";

export const dynamic = "force-dynamic";

type CountRow = { count: number };

export default async function AdminDashboard() {
  const totalUsers = (sqlite.prepare("select count(*) as count from users").get() as CountRow).count;
  const elderlyCount = (sqlite.prepare("select count(*) as count from users where role = 'elderly'").get() as CountRow).count;
  const familyCount = (sqlite.prepare("select count(*) as count from users where role = 'family'").get() as CountRow).count;
  const adminCount = (sqlite.prepare("select count(*) as count from users where role = 'admin'").get() as CountRow).count;
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayCheckins = (sqlite.prepare("select count(*) as count from daily_checkins where checkin_date = ?").get(todayKey) as CountRow).count;
  const totalCheckins = (sqlite.prepare("select count(*) as count from daily_checkins").get() as CountRow).count;
  const pendingAlerts = (sqlite.prepare("select count(*) as count from alerts where status = 'pending'").get() as CountRow).count;
  const totalDemands = (sqlite.prepare("select count(*) as count from service_demands").get() as CountRow).count;

  const recentUsers = sqlite
    .prepare("select id, name, phone, role, created_at from users order by created_at desc limit 10")
    .all() as { id: string; name: string; phone: string; role: string; created_at: number }[];

  return (
    <AdminLayout>
      <h1 className="text-xl font-semibold text-gray-800 mb-6">数据总览</h1>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="用户总数" value={totalUsers} color="blue" />
        <StatCard title="老人" value={elderlyCount} color="green" />
        <StatCard title="子女" value={familyCount} color="purple" />
        <StatCard title="管理员" value={adminCount} color="gray" />
        <StatCard title="今日打卡" value={todayCheckins} color="teal" />
        <StatCard title="累计打卡" value={totalCheckins} color="emerald" />
        <StatCard title="待处理告警" value={pendingAlerts} color="red" />
        <StatCard title="服务需求" value={totalDemands} color="indigo" />
      </div>

      {/* 最近注册用户 */}
      <section className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <h2 className="text-base font-semibold text-gray-800 px-5 pt-4 pb-3 border-b border-gray-100">
          最近注册用户
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-50">
                <th className="px-5 py-3 font-medium">姓名</th>
                <th className="px-5 py-3 font-medium">手机号</th>
                <th className="px-5 py-3 font-medium">角色</th>
                <th className="px-5 py-3 font-medium">注册时间</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((u, i) => (
                <tr key={u.id} className={i < recentUsers.length - 1 ? "border-b border-gray-50" : ""}>
                  <td className="px-5 py-3 text-gray-800">{u.name}</td>
                  <td className="px-5 py-3 text-gray-500">{u.phone}</td>
                  <td className="px-5 py-3">
                    <span
                      className={
                        "px-2 py-0.5 rounded-full text-xs font-medium " +
                        (u.role === "elderly"
                          ? "bg-green-50 text-green-600"
                          : u.role === "family"
                            ? "bg-blue-50 text-blue-600"
                            : "bg-gray-100 text-gray-500")
                      }
                    >
                      {u.role === "elderly" ? "老人" : u.role === "family" ? "子女" : "管理员"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-400">
                    {u.created_at ? new Date(u.created_at * 1000).toLocaleDateString("zh-CN") : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-green-50 text-green-700 border-green-100",
    purple: "bg-purple-50 text-purple-700 border-purple-100",
    teal: "bg-teal-50 text-teal-700 border-teal-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    red: "bg-red-50 text-red-700 border-red-100",
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-100",
    gray: "bg-gray-50 text-gray-600 border-gray-100",
  };

  return (
    <div
      className={
        "rounded-xl border p-4 " + (colors[color] ?? colors.blue)
      }
    >
      <p className="text-xs font-medium opacity-70">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}
