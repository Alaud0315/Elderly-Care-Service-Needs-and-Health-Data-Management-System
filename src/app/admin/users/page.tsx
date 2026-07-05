import { sqlite } from "@/db";
import { AdminLayout } from "@/components/layout/AdminLayout";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = sqlite
    .prepare("select id, name, phone, role, created_at from users order by created_at desc")
    .all() as { id: string; name: string; phone: string; role: string; created_at: number }[];

  return (
    <AdminLayout>
      <h1 className="text-xl font-semibold text-gray-800 mb-6">用户管理</h1>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 bg-gray-50">
                <th className="px-5 py-3.5 font-medium">姓名</th>
                <th className="px-5 py-3.5 font-medium">手机号</th>
                <th className="px-5 py-3.5 font-medium">角色</th>
                <th className="px-5 py-3.5 font-medium">注册时间</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr
                  key={u.id}
                  className={
                    "border-b border-gray-50 " +
                    (i % 2 === 0 ? "bg-white" : "bg-gray-50/50")
                  }
                >
                  <td className="px-5 py-3.5 text-gray-800 font-medium">{u.name}</td>
                  <td className="px-5 py-3.5 text-gray-500">{u.phone}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={
                        "px-2.5 py-0.5 rounded-full text-xs font-medium " +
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
                  <td className="px-5 py-3.5 text-gray-400">
                    {u.created_at
                      ? new Date(u.created_at * 1000).toLocaleString("zh-CN")
                      : "-"}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-gray-400">
                    暂无用户数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
