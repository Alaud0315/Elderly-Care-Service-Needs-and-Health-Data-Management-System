import { sqlite } from "@/db";
import { type CurrentUser } from "@/lib/auth";
import { getPrimaryElderlyForUser } from "@/lib/care-data";
import { calculateBudget, type BudgetResult } from "./budget-calc";
import type { ServiceType } from "./service-fees";
import { getServiceDemands } from "./care-data";

/**
 * 获取某位老人的费用预算分析
 */
export function getBudgetForElderly(elderlyId: string): BudgetResult | null {
  const elderly = sqlite
    .prepare(
      `select self_care_level as selfCareLevel,
              monthly_income as monthlyIncome
       from elderly_profiles where id = ?`,
    )
    .get(elderlyId) as { selfCareLevel: string; monthlyIncome: number } | undefined;

  if (!elderly) return null;

  const demands = getServiceDemands(elderlyId);
  const frequencies: Record<string, number> = {};
  for (const d of demands) {
    frequencies[d.serviceType] = d.monthlyFrequency;
  }

  return calculateBudget(
    frequencies as Record<ServiceType, number>,
    elderly.selfCareLevel,
    elderly.monthlyIncome,
  );
}

/**
 * 为当前登录用户获取预算（老人端使用）
 */
export function getBudgetForCurrentUser(
  user: CurrentUser,
): BudgetResult | null {
  const elderly = getPrimaryElderlyForUser(user);
  if (!elderly) return null;
  return getBudgetForElderly(elderly.id);
}
