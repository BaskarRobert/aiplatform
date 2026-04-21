import { AnalyticsEvent, PlatformMetrics } from "@builder/shared-types";

export class AnalyticsEngine {
  private events: AnalyticsEvent[] = [];
  private batchSize = 100;

  async track(event: Omit<AnalyticsEvent, "id" | "timestamp">): Promise<void> {
    const fullEvent: AnalyticsEvent = {
      ...event,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };
    this.events.push(fullEvent);

    if (this.events.length >= this.batchSize) {
      await this.flush();
    }
  }

  async flush(): Promise<void> {
    const batch = this.events.splice(0, this.batchSize);
    console.log(`Flushing ${batch.length} events`);
  }

  async getMetrics(timeRange: { start: Date; end: Date }): Promise<PlatformMetrics> {
    return {
      timestamp: new Date(),
      activeUsers: 0,
      projectsCreated: 0,
      deploymentsCount: 0,
      aiRequestsCount: 0,
      avgGenerationLatencyMs: 0,
      errorRate: 0,
    };
  }
}

export { AnalyticsEvent, PlatformMetrics };
