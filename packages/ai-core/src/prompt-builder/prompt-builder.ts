import { 
  GenerationRequest, 
  ProjectBlueprint, 
  ProjectType,
  WorkspaceProject 
} from '@builder/shared-types';
import { AIBrain } from '../brain/ai-brain';
import { z } from 'zod';

const BlueprintSchema = z.object({
  projectType: z.enum(['web_app', 'mobile_app', 'saas_dashboard', 'marketing_site', 'api_service', 'marketplace', 'tool', 'ecommerce']),
  name: z.string(),
  description: z.string(),
  techStack: z.object({
    frontend: z.array(z.string()),
    backend: z.array(z.string()),
    database: z.string(),
    styling: z.string(),
    hosting: z.array(z.string())
  }),
  features: z.array(z.object({
    name: z.string(),
    description: z.string(),
    dependencies: z.array(z.string()),
    complexity: z.enum(['low', 'medium', 'high'])
  })),
  pages: z.array(z.object({
    route: z.string(),
    name: z.string(),
    purpose: z.string(),
    components: z.array(z.string())
  }))
});

export class PromptBuilder {
  constructor(private brain: AIBrain) {}

  async buildBlueprint(
    userPrompt: string, 
    projectId: string
  ): Promise<{ blueprint: ProjectBlueprint; tasks: string[] }> {
    const request: GenerationRequest = {
      id: crypto.randomUUID(),
      taskType: 'planning',
      prompt: this.buildBlueprintPrompt(userPrompt),
      metadata: { projectId }
    };

    const result = await this.brain.generate(request);
    const parsed = JSON.parse(this.extractJson(result.content));
    const validated = BlueprintSchema.parse(parsed);

    const blueprint: ProjectBlueprint = {
      id: crypto.randomUUID(),
      projectId,
      projectType: validated.projectType,
      name: validated.name,
      description: validated.description,
      inferredTechStack: validated.techStack,
      featureModules: validated.features.map((f: any) => ({ ...f, id: crypto.randomUUID() })),
      pages: validated.pages.map((p: any) => ({ ...p, id: crypto.randomUUID() })),
      generatedAt: new Date()
    };

    const tasks = this.deriveGenerationTasks(blueprint);
    return { blueprint, tasks };
  }

  private buildBlueprintPrompt(userPrompt: string): string {
    return `Analyze the following software idea and produce a detailed project blueprint as JSON.

User Request: "${userPrompt}"

Return valid JSON with these keys:
- projectType
- name
- description
- techStack (frontend[], backend[], database, styling, hosting[])
- features[] (name, description, dependencies[], complexity)
- pages[] (route, name, purpose, components[])

Be specific about frameworks and technologies.`;
  }

  private extractJson(content: string): string {
    const match = content.match(/```json\n([\s\S]*?)\n```/) || content.match(/\{[\s\S]*\}/);
    return match ? (match[1] || match[0]) : content;
  }

  private deriveGenerationTasks(blueprint: ProjectBlueprint): string[] {
    const tasks: string[] = [];
    tasks.push('scaffold_project_structure');
    for (const page of blueprint.pages) {
      tasks.push(`generate_page:${page.route}`);
    }
    for (const feature of blueprint.featureModules) {
      tasks.push(`implement_feature:${feature.id}`);
    }
    if (blueprint.databaseSchema) {
      tasks.push('generate_database_schema');
    }
    tasks.push('configure_deployment');
    return tasks;
  }
}
