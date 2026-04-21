import { SubscriptionPlan, UsageQuota, PlanLimits, WorkspaceIdentity } from "@builder/shared-types";

export class QuotaEnforcer {
  private plans: Map<string, SubscriptionPlan> = new Map();

  registerPlan(plan: SubscriptionPlan): void {
    this.plans.set(plan.slug, plan);
  }

  async checkQuota(
    workspace: WorkspaceIdentity,
    currentUsage: UsageQuota,
    action: keyof PlanLimits
  ): Promise<{ allowed: boolean; reason?: string }> {
    const plan = this.plans.get(workspace.plan);
    if (!plan) return { allowed: false, reason: "Invalid plan" };

    const limits = plan.limits;

    switch (action) {
      case "maxProjects":
        if (currentUsage.projectsUsed >= limits.maxProjects) {
          return { allowed: false, reason: `Project limit reached (${limits.maxProjects})` };
        }
        break;
      case "maxStorageBytes":
        if (currentUsage.storageUsedBytes >= limits.maxStorageBytes) {
          return { allowed: false, reason: "Storage limit reached" };
        }
        break;
      case "maxAiRequestsPerDay":
        if (currentUsage.aiRequestsUsed >= limits.maxAiRequestsPerDay) {
          return { allowed: false, reason: "Daily AI request limit reached" };
        }
        break;
      case "maxDeploymentsPerMonth":
        if (currentUsage.deploymentsUsed >= limits.maxDeploymentsPerMonth) {
          return { allowed: false, reason: "Monthly deployment limit reached" };
        }
        break;
    }

    return { allowed: true };
  }
}

export { SubscriptionPlan, UsageQuota, PlanLimits };
