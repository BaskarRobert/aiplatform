import { 
  DeploymentConfig, 
  DeploymentRun, 
  DeploymentLog, 
  DeploymentTarget,
  GitHubConnection 
} from '@builder/shared-types';

export interface DeploymentTargetAdapter {
  readonly target: DeploymentTarget;
  deploy(config: DeploymentConfig, run: DeploymentRun): Promise<{ url: string; logs: DeploymentLog[] }>;
  rollback(run: DeploymentRun): Promise<void>;
  getLogs(run: DeploymentRun): Promise<DeploymentLog[]>;
}

export class DeployOrchestrator {
  private targets: Map<DeploymentTarget, DeploymentTargetAdapter> = new Map();

  registerTarget(adapter: DeploymentTargetAdapter): void {
    this.targets.set(adapter.target, adapter);
  }

  async deploy(config: DeploymentConfig): Promise<DeploymentRun> {
    const adapter = this.targets.get(config.target);
    if (!adapter) throw new Error(`No adapter registered for target: ${config.target}`);

    const run: DeploymentRun = {
      id: crypto.randomUUID(),
      configId: config.id,
      status: 'pending',
      logs: [],
      startedAt: new Date(),
      version: `v${Date.now()}`
    };

    run.status = 'building';

    try {
      const result = await adapter.deploy(config, run);
      run.status = 'success';
      run.url = result.url;
      run.logs.push(...result.logs);
    } catch (err) {
      run.status = 'failed';
      run.logs.push({
        timestamp: new Date(),
        level: 'error',
        message: (err as Error).message,
        source: 'orchestrator'
      });
    }

    run.completedAt = new Date();
    return run;
  }

  async syncToGitHub(
    connection: GitHubConnection, 
    projectFiles: { path: string; content: string }[], 
    repo: string, 
    branch: string
  ): Promise<void> {
    // Implementation using GitHub API
    const token = connection.accessToken;
    // Simplified: would use octokit or fetch to commit files
    console.log(`Syncing ${projectFiles.length} files to ${repo}@${branch}`);
  }
}

export { DeploymentConfig, DeploymentRun, DeploymentLog, DeploymentTarget, GitHubConnection };
