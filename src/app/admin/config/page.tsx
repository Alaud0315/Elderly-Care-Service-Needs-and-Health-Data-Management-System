import { AdminLayout } from "@/components/layout/AdminLayout";

export const dynamic = "force-dynamic";

export default function AdminConfigPage() {
  return (
    <AdminLayout>
      <h1 className="text-xl font-semibold text-gray-800 mb-6">系统配置</h1>

      {/* 服务费用 */}
      <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-4">
        <h2 className="text-base font-semibold text-gray-800 mb-4">服务费用配置</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="pb-2.5 font-medium">服务类型</th>
              <th className="pb-2.5 font-medium">单价（元）</th>
              <th className="pb-2.5 font-medium">成本（元）</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["紧急救助", "0", "8"],
              ["助餐", "12", "10"],
              ["助浴", "30", "25"],
              ["康复理疗", "40", "32"],
              ["上门护理", "35", "28"],
              ["日间照料", "50", "40"],
            ].map(([name, price, cost]) => (
              <tr key={name} className="border-b border-gray-50">
                <td className="py-2.5 text-gray-800">{name}</td>
                <td className="py-2.5 text-gray-600">{price}</td>
                <td className="py-2.5 text-gray-600">{cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-gray-400">
          注：紧急救助为公益服务，费用由政府承担；其他服务费用在预算范围内由个人承担。
        </p>
      </section>

      {/* 预算比例 */}
      <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-4">
        <h2 className="text-base font-semibold text-gray-800 mb-4">预算比例配置</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="pb-2.5 font-medium">自理等级</th>
              <th className="pb-2.5 font-medium">月度费用上限</th>
              <th className="pb-2.5 font-medium">计算方式</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["自理", "月收入的 20%", "月收入 × 20%"],
              ["半自理", "月收入的 25%", "月收入 × 25%"],
              ["失能", "月收入的 30%", "月收入 × 30%"],
            ].map(([level, limit, formula]) => (
              <tr key={level} className="border-b border-gray-50">
                <td className="py-2.5 text-gray-800">{level}</td>
                <td className="py-2.5 text-gray-600">{limit}</td>
                <td className="py-2.5 text-gray-400 text-xs">{formula}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* 健康指标参考范围 */}
      <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-base font-semibold text-gray-800 mb-4">健康指标参考范围</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="pb-2.5 font-medium">指标</th>
              <th className="pb-2.5 font-medium">正常范围</th>
              <th className="pb-2.5 font-medium">告警阈值</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["血压", "收缩压 < 140, 舒张压 < 90", "≥ 140/90"],
              ["心率", "60 - 100 次/分", "> 100 或 < 60"],
              ["血糖（空腹）", "3.9 - 6.1 mmol/L", "≥ 7.0 或 ≤ 3.9"],
              ["体温", "36.0 - 37.2 °C", "≥ 37.3"],
            ].map(([name, normal, alert]) => (
              <tr key={name} className="border-b border-gray-50">
                <td className="py-2.5 text-gray-800">{name}</td>
                <td className="py-2.5 text-gray-600">{normal}</td>
                <td className="py-2.5 text-gray-500 text-xs">{alert}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AdminLayout>
  );
}
