"use client";

import { useState, useMemo } from "react";
import { Download } from "lucide-react";
import HealthChart, { MetricSelector } from "./HealthChart";
import {
  recordsToChartData,
  checkAllAbnormalities,
} from "@/lib/health-utils";
import { healthRecordsToCSV, downloadCSV } from "@/lib/export-utils";

type HealthRecord = {
  id: string;
  bloodPressure: string | null;
  heartRate: number | null;
  bloodSugar: number | null;
  temperature: number | null;
  weight: number | null;
  notes: string | null;
  recordedAt: number | null;
};

type Props = {
  records: HealthRecord[];
};

export default function HealthSection({ records }: Props) {
  const [metric, setMetric] = useState("bloodPressure");
  const [days, setDays] = useState(30);
  // 组件挂载时记录一次当前时间，用于过滤历史数据范围
  const [now] = useState(() => Math.floor(Date.now() / 1000));

  const chartData = useMemo(() => recordsToChartData(records), [records]);

  // 按时间范围过滤
  const filteredData = useMemo(
    () => chartData.filter((d) => d.timestamp > now - days * 86400),
    [chartData, days, now],
  );

  // 最新一条记录的异常检测
  const latestAbnormalities =
    records.length > 0 ? checkAllAbnormalities(records[0]) : [];

  const handleExport = () => {
    const csv = healthRecordsToCSV(records);
    downloadCSV(csv, `健康数据_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 异常告警 */}
      {latestAbnormalities.length > 0 && (
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-warm-amber-light)] p-4">
          <p className="mb-2 text-[var(--font-size-elderly-title)] font-semibold text-[var(--color-warm-amber-dark)]">
            健康提醒
          </p>
          {latestAbnormalities.map((flag, i) => (
            <p
              key={i}
              className="text-[var(--font-size-elderly-body)] text-[var(--color-deep-ink)]"
            >
              {flag.label}：{flag.message}
            </p>
          ))}
        </div>
      )}

      {/* 图表区域 */}
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-soft-surface)] p-4">
        <div className="flex items-center justify-between mb-3">
          <MetricSelector current={metric} onChange={setMetric} />
          {/* 时间范围切换 */}
          <div className="flex gap-1 text-sm">
            {[
              { label: "7天", value: 7 },
              { label: "30天", value: 30 },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setDays(opt.value)}
                className={
                  "px-2 py-1 rounded-[var(--radius-sm)] text-xs font-medium " +
                  (days === opt.value
                    ? "bg-[var(--color-morning-moss)] text-white"
                    : "text-[var(--color-quiet-muted)]")
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <HealthChart data={filteredData} metric={metric} height={280} />
      </div>

      {/* 导出按钮 */}
      {records.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 min-h-[44px] rounded-[var(--radius-md)] bg-[var(--color-morning-moss)] px-4 text-sm font-semibold text-white"
          >
            <Download size={18} />
            导出 CSV
          </button>
        </div>
      )}
    </div>
  );
}
