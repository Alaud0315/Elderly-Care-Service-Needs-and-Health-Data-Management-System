// 数据导出工具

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

/** 将健康记录转为 CSV 文本（UTF-8 BOM 确保 Excel 正确识别中文） */
export function healthRecordsToCSV(records: HealthRecord[]): string {
  const header = "记录时间,血压,心率,血糖,体温,体重,备注";
  const rows = records.map((r) => {
    const time = r.recordedAt
      ? new Date(r.recordedAt * 1000).toLocaleString("zh-CN")
      : "";
    return [
      time,
      r.bloodPressure ?? "",
      r.heartRate ?? "",
      r.bloodSugar ?? "",
      r.temperature ?? "",
      r.weight ?? "",
      r.notes ?? "",
    ].join(",");
  });
  return "﻿" + [header, ...rows].join("\n");
}

/** 触发浏览器下载文件 */
export function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
