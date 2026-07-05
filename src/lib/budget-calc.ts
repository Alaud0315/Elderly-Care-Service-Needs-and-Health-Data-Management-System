import {
  type ServiceType,
  BASE_FREQUENCY,
  SERVICE_PRICE,
  SERVICE_COST,
  BUDGET_RATIO,
  serviceLabels,
} from "./service-fees";

// ---- 类型定义 ----

export type ServiceCostItem = {
  serviceType: ServiceType;
  serviceName: string;
  frequency: number;
  unitPrice: number;
  unitCost: number;
  subtotalPrice: number;
  subtotalCost: number;
};

export type BudgetResult = {
  items: ServiceCostItem[];
  totalPrice: number;
  totalCost: number;
  monthlyIncome: number;
  budgetLimit: number;
  budgetUsagePercent: number;
  isOverBudget: boolean;
  selfCareLevel: string;
};

// ---- 核心函数 ----

/**
 * 计算费用预算
 * @param frequencies  各服务当前需求频次 { meal: 14, bath: 3, ... }
 * @param selfCareLevel 自理等级
 * @param monthlyIncome 月收入
 */
export function calculateBudget(
  frequencies: Record<ServiceType, number>,
  selfCareLevel: string,
  monthlyIncome: number,
): BudgetResult {
  const serviceTypes = Object.keys(SERVICE_PRICE) as ServiceType[];

  const items: ServiceCostItem[] = serviceTypes.map((type) => {
    const freq = frequencies[type] ?? 0;
    return {
      serviceType: type,
      serviceName: serviceLabels[type],
      frequency: freq,
      unitPrice: SERVICE_PRICE[type],
      unitCost: SERVICE_COST[type],
      subtotalPrice: freq * SERVICE_PRICE[type],
      subtotalCost: freq * SERVICE_COST[type],
    };
  });

  const totalPrice = items.reduce((sum, item) => sum + item.subtotalPrice, 0);
  const totalCost = items.reduce((sum, item) => sum + item.subtotalCost, 0);
  const ratio = BUDGET_RATIO[selfCareLevel] ?? 0.25;
  const budgetLimit = monthlyIncome * ratio;
  const budgetUsagePercent =
    budgetLimit > 0 ? Math.round((totalPrice / budgetLimit) * 100) : 0;

  return {
    items,
    totalPrice: Math.round(totalPrice),
    totalCost: Math.round(totalCost),
    monthlyIncome,
    budgetLimit: Math.round(budgetLimit),
    budgetUsagePercent,
    isOverBudget: totalPrice > budgetLimit,
    selfCareLevel,
  };
}

/**
 * 超限缩编算法：当费用超过预算时按比例缩减
 * @returns 缩减后的建议频次
 */
export function reduceToBudget(
  frequencies: Record<ServiceType, number>,
  selfCareLevel: string,
  monthlyIncome: number,
): Record<ServiceType, number> {
  const result = { ...frequencies };
  const ratio = BUDGET_RATIO[selfCareLevel] ?? 0.25;
  const budgetLimit = monthlyIncome * ratio;

  const serviceTypes = Object.keys(SERVICE_PRICE) as ServiceType[];
  let total = serviceTypes.reduce(
    (sum, t) => sum + (result[t] ?? 0) * SERVICE_PRICE[t],
    0,
  );

  if (total <= budgetLimit) return result;

  // 紧急救助不缩减（公益免费）
  const reducible = serviceTypes.filter((t) => t !== "emergency");

  for (let iter = 0; iter < 10 && total > budgetLimit; iter++) {
    let reducibleTotal = 0;
    for (const t of reducible) reducibleTotal += result[t] * SERVICE_PRICE[t];
    if (reducibleTotal <= 0) break;

    const factor = (reducibleTotal - (total - budgetLimit)) / reducibleTotal;
    for (const t of reducible) {
      result[t] = Math.max(0, Math.floor((result[t] ?? 0) * factor));
    }

    total = serviceTypes.reduce(
      (sum, t) => sum + (result[t] ?? 0) * SERVICE_PRICE[t],
      0,
    );
  }

  return result;
}

/**
 * 基于自理等级和收入的推荐频次
 */
export function getRecommendedFrequencies(
  selfCareLevel: string,
  monthlyIncome: number,
): Record<ServiceType, number> {
  const base = BASE_FREQUENCY[selfCareLevel];
  if (!base) return { ...BASE_FREQUENCY.self_care };
  return reduceToBudget(base, selfCareLevel, monthlyIncome);
}
