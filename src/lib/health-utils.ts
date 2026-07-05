// 健康数据工具函数：异常值检测 + 图表数据格式化

export type AbnormalFlag = {
  field: string;
  label: string;
  value: string | number;
  message: string;
  severity: "warning" | "danger";
};

/** 检测血压异常（正常收缩压<140，舒张压<90） */
export function checkBloodPressure(value: string): AbnormalFlag | null {
  const parts = value.split("/").map(Number);
  if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1])) return null;
  const [sys, dia] = parts;

  if (sys >= 180 || dia >= 120)
    return { field: "bloodPressure", label: "血压", value, severity: "danger", message: "血压极高危！请立即就医" };
  if (sys >= 140 || dia >= 90)
    return { field: "bloodPressure", label: "血压", value, severity: "warning", message: "血压偏高，建议监测" };
  if (sys < 90 || dia < 60)
    return { field: "bloodPressure", label: "血压", value, severity: "warning", message: "血压偏低，注意观察" };
  return null;
}

/** 检测心率异常（正常60-100） */
export function checkHeartRate(value: number): AbnormalFlag | null {
  if (value > 100) return { field: "heartRate", label: "心率", value, severity: "warning", message: "心率偏快" };
  if (value < 60) return { field: "heartRate", label: "心率", value, severity: "warning", message: "心率偏慢" };
  return null;
}

/** 检测血糖异常（空腹正常3.9-6.1） */
export function checkBloodSugar(value: number): AbnormalFlag | null {
  if (value >= 11.1) return { field: "bloodSugar", label: "血糖", value, severity: "danger", message: "血糖极高，请立即就医" };
  if (value >= 7.0) return { field: "bloodSugar", label: "血糖", value, severity: "warning", message: "血糖偏高，建议复查" };
  if (value <= 3.9) return { field: "bloodSugar", label: "血糖", value, severity: "warning", message: "血糖偏低，注意补充糖分" };
  return null;
}

/** 综合检测所有指标异常 */
export function checkAllAbnormalities(record: {
  bloodPressure?: string | null;
  heartRate?: number | null;
  bloodSugar?: number | null;
}): AbnormalFlag[] {
  const flags: AbnormalFlag[] = [];
  if (record.bloodPressure) {
    const f = checkBloodPressure(record.bloodPressure);
    if (f) flags.push(f);
  }
  if (record.heartRate != null) {
    const f = checkHeartRate(record.heartRate);
    if (f) flags.push(f);
  }
  if (record.bloodSugar != null) {
    const f = checkBloodSugar(record.bloodSugar);
    if (f) flags.push(f);
  }
  return flags;
}

/** 图表数据点 */
export type ChartDataPoint = {
  date: string;
  time: string;
  timestamp: number;
  systolic?: number;
  diastolic?: number;
  heartRate?: number;
  bloodSugar?: number;
  temperature?: number;
  weight?: number;
};

/** 将健康记录转为图表数据格式 */
export function recordsToChartData(
  records: {
    bloodPressure?: string | null;
    heartRate?: number | null;
    bloodSugar?: number | null;
    temperature?: number | null;
    weight?: number | null;
    recordedAt?: number | null;
  }[],
): ChartDataPoint[] {
  return records
    .map((r) => {
      const bp = r.bloodPressure ? r.bloodPressure.split("/").map(Number) : [];
      const d = r.recordedAt ? new Date(r.recordedAt * 1000) : new Date();
      return {
        date: `${d.getMonth() + 1}/${d.getDate()}`,
        time: `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`,
        timestamp: r.recordedAt ?? 0,
        systolic: bp.length >= 2 ? bp[0] : undefined,
        diastolic: bp.length >= 2 ? bp[1] : undefined,
        heartRate: r.heartRate ?? undefined,
        bloodSugar: r.bloodSugar ?? undefined,
        temperature: r.temperature ?? undefined,
        weight: r.weight ?? undefined,
      };
    })
    .sort((a, b) => a.timestamp - b.timestamp);
}
