"use client";

// Recharts Tooltip formatter types are complex; use inline overrides
/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { ChartDataPoint } from "@/lib/health-utils";

type MetricConfig = {
  key: string;
  label: string;
  color: string;
  unit: string;
  yMin?: number;
  yMax?: number;
  refLine?: number;
  refLabel?: string;
};

const METRICS: Record<string, MetricConfig> = {
  bloodPressure: {
    key: "systolic",
    label: "收缩压",
    color: "#D32F2F",
    unit: "mmHg",
    yMin: 60,
    yMax: 200,
    refLine: 140,
    refLabel: "偏高阈值",
  },
  heartRate: {
    key: "heartRate",
    label: "心率",
    color: "#1976D2",
    unit: "次/分",
    yMin: 40,
    yMax: 140,
    refLine: 100,
    refLabel: "偏高阈值",
  },
  bloodSugar: {
    key: "bloodSugar",
    label: "血糖",
    color: "#388E3C",
    unit: "mmol/L",
    yMin: 2,
    yMax: 15,
    refLine: 7.0,
    refLabel: "偏高阈值",
  },
  temperature: {
    key: "temperature",
    label: "体温",
    color: "#F57C00",
    unit: "°C",
    yMin: 35,
    yMax: 40,
  },
};

type Props = {
  data: ChartDataPoint[];
  metric: string;
  height?: number;
};

export default function HealthChart({
  data,
  metric,
  height = 300,
}: Props) {
  const cfg = METRICS[metric];
  if (!cfg) return <p className="text-sm text-gray-500">不支持的指标类型</p>;

  return (
    <div className="w-full">
      <p className="mb-2 text-sm font-medium text-gray-500">
        {cfg.label}（{cfg.unit}）趋势
      </p>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={data}
          margin={{ top: 8, right: 20, left: -10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" fontSize={11} tickMargin={4} />
          <YAxis
            domain={[cfg.yMin ?? "auto", cfg.yMax ?? "auto"]}
            fontSize={11}
            tickMargin={4}
          />
          <Tooltip
            formatter={(value: any) => [`${value} ${cfg.unit}`, cfg.label]}
            labelFormatter={(label: any) => `日期: ${label}`}
          />
          <Legend />

          {/* 参考线 */}
          {cfg.refLine != null && (
            <ReferenceLine
              y={cfg.refLine}
              stroke="#FF9800"
              strokeDasharray="5 5"
              strokeWidth={1.5}
              label={
                cfg.refLabel
                  ? { value: cfg.refLabel, fontSize: 10, fill: "#FF9800" }
                  : undefined
              }
            />
          )}

          {/* 血压：收缩压 + 舒张压 */}
          {metric === "bloodPressure" ? (
            <>
              <Line
                type="monotone"
                dataKey="systolic"
                name="收缩压"
                stroke="#D32F2F"
                strokeWidth={2}
                dot={{ r: 3, fill: "#D32F2F" }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="diastolic"
                name="舒张压"
                stroke="#E57373"
                strokeWidth={2}
                dot={{ r: 3, fill: "#E57373" }}
                activeDot={{ r: 5 }}
              />
            </>
          ) : (
            <Line
              type="monotone"
              dataKey={cfg.key}
              name={cfg.label}
              stroke={cfg.color}
              strokeWidth={2}
              dot={{ r: 3, fill: cfg.color }}
              activeDot={{ r: 5 }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** 指标切换选择器 */
export function MetricSelector({
  current,
  onChange,
}: {
  current: string;
  onChange: (m: string) => void;
}) {
  const options = [
    { value: "bloodPressure", label: "血压" },
    { value: "heartRate", label: "心率" },
    { value: "bloodSugar", label: "血糖" },
    { value: "temperature", label: "体温" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={
            "min-h-[40px] rounded-[var(--radius-md)] px-4 text-sm font-medium transition-colors " +
            (current === opt.value
              ? "bg-[var(--color-morning-moss)] text-white"
              : "bg-white text-[var(--color-deep-ink)] hover:bg-[var(--color-morning-moss-light)]")
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
