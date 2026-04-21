import { 
  AgentRun, 
  AgentTask, 
  AgentType, 
  AgentTaskLog,
  ProjectBlueprint 
} from '@builder/shared-types';
import { AIBrain } from '@builder/ai-core';
import { ProjectManager } from '@builder/workspace';

export interface AgentContext {
  brain: AIBrain;
  projectManager: ProjectManager;
  projectId: string;
  blueprint?: ProjectBlueprint;
  workspaceFiles: string[];
}

export interface Agent {
  type: AgentType;
  execute(task: AgentTask, context: AgentContext): Promise<Record<string, unknown>>;
}

export class AgentOrchestrator {
  private agents: Map<AgentType, Agent> = new Map();
  private activeRuns: Map<string, AgentRun> = new Map();

  registerAgent(agent: Agent): void {
    this.agents.set(agent.type, agent);
  }

  async startRun(params: {
    projectId: string;
    blueprint?: ProjectBlueprint;
    taskGraph: AgentTask[];
  }): Promise<AgentRun> {
    const run: AgentRun = {
      id: crypto.randomUUID(),
      projectId: params.projectId,
      blueprintId: params.blueprint?.id,
      status: 'running',
      tasks: params.taskGraph,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.activeRuns.set(run.id, run);

    this.executeRun(run, params.blueprint).catch(err => {
      run.status = 'failed';
      console.error(`Agent run ${run.id} failed:`, err);
    });

    return run;
  }

  private async executeRun(run: AgentRun, blueprint?: ProjectBlueprint): Promise<void> {
    const completed = new Set<string>();
    const pending = new Set(run.tasks.map(t => t.id));

    while (pending.size > 0) {
      const ready = run.tasks.filter(t => 
        pending.has(t.id) && 
        t.dependencies.every(dep => completed.has(dep))
      );

      if (ready.length === 0 && pending.size > 0) {
        throw new Error('Dependency deadlock detected in agent task graph');
      }

      await Promise.all(ready.map(async task => {
        const agent = this.agents.get(task.agentType);
        if (!agent) throw new Error(`No agent registered for type: ${task.agentType}`);

        task.status = 'running';
        task.startedAt = new Date();

        try {
          for (let attempt = 0; attempt <= task.maxRetries; attempt++) {
            try {
              const result = await agent.execute(task, {} as AgentContext);
              task.output = result;
              task.status = 'completed';
              break;
            } catch (err) {
              task.retryCount = attempt + 1;
              task.logs.push({
                timestamp: new Date(),
                level: 'error',
                message: `Attempt ${attempt + 1} failed: ${(err as Error).message}`
              });

              if (attempt === task.maxRetries) {
                task.status = 'failed';
                throw err;
              }
              task.status = 'retrying';
            }
          }
        } catch (err) {
          task.status = 'failed';
        } finally {
          task.completedAt = new Date();
          completed.add(task.id);
          pending.delete(task.id);
        }
      }));
    }

    run.status = run.tasks.every(t => t.status === 'completed') ? 'completed' : 'failed';
    run.updatedAt = new Date();
  }

  getRunStatus(runId: string): AgentRun | undefined {
    return this.activeRuns.get(runId);
  }
}

export { AgentRun, AgentTask, AgentType, AgentTaskLog, ProjectBlueprint };
