import { TIER_LIMITS, type Plan, type TierLimits } from "@/types";

export function getLimitsForPlan(plan?: Plan | null): TierLimits {
  return TIER_LIMITS[plan || "free"];
}

export async function getUserPlan(userId: string | null | undefined): Promise<Plan> {
  if (!userId || userId === "anonymous") return "free";
  try {
    const { getUserByClerkId } = await import("@/lib/db/queries");
    const user = await getUserByClerkId(userId);
    return (user?.plan as Plan) || "free";
  } catch {
    return "free";
  }
}

export async function requireLimit<K extends keyof TierLimits>(
  userId: string | null | undefined,
  key: K
): Promise<{ ok: boolean; limits: TierLimits; plan: Plan; value: TierLimits[K] }> {
  const plan = await getUserPlan(userId);
  const limits = getLimitsForPlan(plan);
  return { ok: Boolean(limits[key]), limits, plan, value: limits[key] };
}
