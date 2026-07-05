// 服务费用和业务规则配置

export const serviceLabels = {
  emergency: "紧急救助",
  meal: "助餐",
  bath: "助浴",
  rehab: "康复理疗",
  nursing: "上门护理",
  daycare: "日间照料",
} as const;

export type ServiceType = keyof typeof serviceLabels;

// 按自理等级的月均基准需求频次（来源：附件2）
export const BASE_FREQUENCY: Record<string, Record<ServiceType, number>> = {
  self_care: { emergency: 0, meal: 14, bath: 2, rehab: 2, nursing: 1, daycare: 0 },
  semi_dependent: { emergency: 1, meal: 18, bath: 4, rehab: 5, nursing: 4, daycare: 4 },
  dependent: { emergency: 2, meal: 22, bath: 6, rehab: 8, nursing: 8, daycare: 8 },
};

// 服务单价（元/次）
export const SERVICE_PRICE: Record<ServiceType, number> = {
  emergency: 0,
  meal: 12,
  bath: 30,
  rehab: 40,
  nursing: 35,
  daycare: 50,
};

// 服务成本（元/次）
export const SERVICE_COST: Record<ServiceType, number> = {
  emergency: 8,
  meal: 10,
  bath: 25,
  rehab: 32,
  nursing: 28,
  daycare: 40,
};

// 各自理等级的月度费用上限比例
export const BUDGET_RATIO: Record<string, number> = {
  self_care: 0.2,
  semi_dependent: 0.25,
  dependent: 0.3,
};
