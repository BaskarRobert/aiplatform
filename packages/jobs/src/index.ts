import { BackgroundJob, JobType } from '@builder/shared-types';

export interface JobHandler {
  type: JobType;
  execute(payload: Record<string, unknown>): Promise<Record<string, unknown>>;
}

export class JobRunner {
  private handlers: Map<JobType, JobHandler> = new Map();
  private queue: BackgroundJob[] = [];
  private running = false;

  registerHandler(handler: JobHandler): void {
    this.handlers.set(handler.type, handler);
  }

  async enqueue(job: Omit<BackgroundJob, 'id' | 'createdAt' | 'status'>): Promise<BackgroundJob> {
    const fullJob: BackgroundJob = {
      ...job,
      id: crypto.randomUUID(),
      status: 'queued',
      createdAt: new Date()
    };
    this.queue.push(fullJob);
    this.processQueue();
    return fullJob;
  }

  private async processQueue(): Promise<void> {
    if (this.running) return;
    this.running = true;

    while (this.queue.length > 0) {
      this.queue.sort((a, b) => b.priority - a.priority || a.createdAt.getTime() - b.createdAt.getTime());

      const job = this.queue.shift()!;
      const handler = this.handlers.get(job.type);

      if (!handler) {
        job.status = 'failed';
        job.errorMessage = `No handler for job type: ${job.type}`;
        continue;
      }

      job.status = 'running';
      job.startedAt = new Date();

      try {
        const result = await handler.execute(job.payload);
        job.status = 'completed';
        job.result = result;
      } catch (err) {
        job.attempts++;
        if (job.attempts >= job.maxAttempts) {
          job.status = 'failed';
          job.errorMessage = (err as Error).message;
        } else {
          job.status = 'queued';
          this.queue.push(job);
        }
      } finally {
        job.completedAt = new Date();
      }
    }

    this.running = false;
  }
}

export { BackgroundJob, JobType };
