// ==========================================
// AI Core Types
// ==========================================

export type AIProviderId = 'anthropic' | 'openai' | 'google' | 'groq' | 'deepseek';

export type AuthMethod = 'api_key' | 'oauth' | 'session' | 'provider_native';

export interface AIProviderConnection {
  id: string;
  providerId: AIProviderId;
  authMethod: AuthMethod;
  credentials: {
    apiKey?: string;
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: Date;
  };
  config: {
    defaultModel?: string;
    customBaseUrl?: string;
    rateLimitRpm?: number;
  };
  status: 'active' | 'error' | 'rate_limited';
  lastUsedAt: Date;
  createdAt: Date;
}

export type TaskType = 
  | 'planning' 
  | 'code_generation' 
  | 'logic' 
  | 'debugging' 
  | 'fast_draft' 
  | 'optimization' 
  | 'general_chat' 
  | 'ui_design' 
  | 'review';

export interface ModelRoutingRule {
  taskType: TaskType;
  preferredProviders: AIProviderId[];
  fallbackProviders: AIProviderId[];
  preferredModels: string[];
}

export interface GenerationRequest {
  id: string;
  taskType: TaskType;
  prompt: string;
  systemPrompt?: string;
  context?: RetrievalContext[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
  metadata?: Record<string, unknown>;
}

export interface GenerationResult {
  id: string;
  requestId: string;
  content: string;
  model: string;
  providerId: AIProviderId;
  usage: { promptTokens: number; completionTokens: number; totalTokens: number };
  finishReason: string;
  latencyMs: number;
}

export interface UnifiedGenerationInterface {
  generate(request: GenerationRequest): Promise<GenerationResult>;
  stream(request: GenerationRequest): AsyncIterableIterator<GenerationResult>;
}

// ==========================================
// Project Blueprint & Prompt Builder
// ==========================================

export type ProjectType = 
  | 'web_app' 
  | 'mobile_app' 
  | 'saas_dashboard' 
  | 'marketing_site' 
  | 'api_service' 
  | 'marketplace' 
  | 'tool' 
  | 'ecommerce';

export interface ProjectBlueprint {
  id: string;
  projectId: string;
  projectType: ProjectType;
  name: string;
  description: string;
  inferredTechStack: TechStack;
  featureModules: FeatureModule[];
  pages: PageBlueprint[];
  databaseSchema?: DatabaseSchema;
  apiRoutes?: ApiRouteBlueprint[];
  authRequirements?: AuthRequirements;
  generatedAt: Date;
}

export interface TechStack {
  frontend: string[];
  backend: string[];
  database: string;
  styling: string;
  hosting: string[];
}

export interface FeatureModule {
  id: string;
  name: string;
  description: string;
  dependencies: string[];
  estimatedComplexity: 'low' | 'medium' | 'high';
}

export interface PageBlueprint {
  id: string;
  route: string;
  name: string;
  purpose: string;
  components: string[];
  dataRequirements?: string[];
}

export interface DatabaseSchema {
  tables: TableDefinition[];
}

export interface TableDefinition {
  name: string;
  columns: { name: string; type: string; constraints?: string[] }[];
  relations?: { table: string; type: 'oneToOne' | 'oneToMany' | 'manyToMany' }[];
}

export interface ApiRouteBlueprint {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description: string;
  authRequired: boolean;
}

export interface AuthRequirements {
  methods: ('email' | 'oauth' | 'magic_link')[];
  roles?: string[];
}

// ==========================================
// Workspace & Files
// ==========================================

export interface WorkspaceProject {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  type: ProjectType;
  blueprint?: ProjectBlueprint;
  status: 'draft' | 'generating' | 'ready' | 'building' | 'deployed' | 'error';
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  teamMembers: ProjectMember[];
}

export interface ProjectMember {
  userId: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  joinedAt: Date;
}

export interface ProjectFile {
  id: string;
  projectId: string;
  path: string;
  content: string;
  language: string;
  sizeBytes: number;
  checksum: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface FileVersion {
  id: string;
  fileId: string;
  content: string;
  checksum: string;
  commitMessage?: string;
  createdAt: Date;
  createdBy: string;
}

export interface WorkspaceMemory {
  id: string;
  projectId: string;
  type: 'prompt' | 'decision' | 'log' | 'note' | 'context';
  content: string;
  metadata?: Record<string, unknown>;
  embeddingId?: string;
  createdAt: Date;
}

// ==========================================
// Preview
// ==========================================

export interface PreviewSession {
  id: string;
  projectId: string;
  status: 'starting' | 'running' | 'building' | 'error' | 'stopped';
  url?: string;
  localUrl?: string;
  routeState?: Record<string, unknown>;
  lastBuildLog?: string;
  updatedAt: Date;
}

// ==========================================
// Deployment
// ==========================================

export type DeploymentTarget = 
  | 'vercel' 
  | 'netlify' 
  | 'firebase' 
  | 'supabase' 
  | 'docker' 
  | 'custom_vps' 
  | 'desktop_local';

export interface DeploymentConfig {
  id: string;
  projectId: string;
  target: DeploymentTarget;
  githubRepo?: string;
  branch: string;
  buildCommand?: string;
  outputDirectory?: string;
  environmentVariables: Record<string, string>;
  customDomain?: string;
  sslEnabled: boolean;
}

export interface DeploymentRun {
  id: string;
  configId: string;
  status: 'pending' | 'building' | 'deploying' | 'success' | 'failed' | 'rolled_back';
  logs: DeploymentLog[];
  startedAt: Date;
  completedAt?: Date;
  url?: string;
  version: string;
}

export interface DeploymentLog {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source: string;
}

export interface GitHubConnection {
  id: string;
  userId: string;
  accessToken: string;
  username: string;
  repos: string[];
  connectedAt: Date;
}

// ==========================================
// RAG
// ==========================================

export interface RAGDocument {
  id: string;
  projectId: string;
  sourceType: 'file' | 'note' | 'log' | 'template' | 'doc';
  sourceId: string;
  title: string;
  content: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface RAGChunk {
  id: string;
  documentId: string;
  content: string;
  embedding: number[];
  index: number;
  metadata: Record<string, unknown>;
}

export interface RetrievalContext {
  chunkId: string;
  content: string;
  score: number;
  source: string;
}

export interface VectorStoreConfig {
  provider: 'pgvector' | 'qdrant' | 'pinecone' | 'weaviate';
  connectionString: string;
  collectionName: string;
  dimension: number;
}

// ==========================================
// Agents & Tasks
// ==========================================

export type AgentType = 'planner' | 'coder' | 'ui_designer' | 'debugger' | 'reviewer' | 'deployer';

export interface AgentTask {
  id: string;
  runId: string;
  agentType: AgentType;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'retrying';
  dependencies: string[];
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  logs: AgentTaskLog[];
  retryCount: number;
  maxRetries: number;
  startedAt?: Date;
  completedAt?: Date;
}

export interface AgentTaskLog {
  timestamp: Date;
  level: 'info' | 'warn' | 'error';
  message: string;
}

export interface AgentRun {
  id: string;
  projectId: string;
  blueprintId?: string;
  status: 'running' | 'completed' | 'failed';
  tasks: AgentTask[];
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// Marketplace
// ==========================================

export interface DomainListing {
  id: string;
  provider: 'namecheap' | 'godaddy' | 'hostinger' | 'cloudflare' | 'porkbun';
  domain: string;
  priceUsd: number;
  renewalPriceUsd: number;
  available: boolean;
  tld: string;
  features: string[];
  score: number;
}

export interface HostingProvider {
  id: string;
  name: string;
  slug: 'vercel' | 'netlify' | 'firebase' | 'supabase' | 'hostinger' | 'digitalocean' | 'custom';
  pricingTiers: { name: string; priceUsd: number; features: string[] }[];
  supportedProjectTypes: ProjectType[];
  recommendedFor: string[];
  affiliateUrl?: string;
}

export interface MarketplaceSelection {
  id: string;
  projectId: string;
  domain?: DomainListing;
  hosting?: HostingProvider;
  deploymentConfig?: DeploymentConfig;
}

// ==========================================
// Collaboration
// ==========================================

export interface WorkspaceInvitation {
  id: string;
  workspaceId: string;
  email: string;
  role: ProjectMember['role'];
  invitedBy: string;
  status: 'pending' | 'accepted' | 'expired';
  expiresAt: Date;
  createdAt: Date;
}

export interface Comment {
  id: string;
  projectId: string;
  targetType: 'file' | 'deployment' | 'preview' | 'general';
  targetId: string;
  authorId: string;
  content: string;
  resolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActivityFeedItem {
  id: string;
  projectId: string;
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

// ==========================================
// Desktop Runtime
// ==========================================

export interface DesktopNodeRegistration {
  nodeId: string;
  userId: string;
  deviceName: string;
  platform: 'windows' | 'macos' | 'linux';
  version: string;
  status: 'online' | 'offline' | 'busy';
  capabilities: ('preview' | 'build' | 'host' | 'sync')[];
  localAddresses: string[];
  lastSeenAt: Date;
  registeredAt: Date;
}

export interface LocalRuntimeState {
  nodeId: string;
  projectId?: string;
  status: 'idle' | 'syncing' | 'building' | 'previewing' | 'hosting' | 'error';
  activeProcesses: LocalProcess[];
  portMappings: PortMapping[];
  syncStatus: 'synced' | 'syncing' | 'conflict' | 'offline';
}

export interface LocalProcess {
  pid: number;
  type: 'preview' | 'build' | 'host' | 'sync';
  command: string;
  cwd: string;
  startedAt: Date;
  logsTail: string[];
}

export interface PortMapping {
  internalPort: number;
  externalPort: number;
  protocol: 'http' | 'https' | 'tcp';
  url: string;
}

export interface DesktopSyncPayload {
  nodeId: string;
  projectId: string;
  files: { path: string; content: string; checksum: string }[];
  deletedFiles: string[];
  memoryEntries: WorkspaceMemory[];
  timestamp: Date;
}

// ==========================================
// Auth & Identity
// ==========================================

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkspaceIdentity {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  plan: 'free' | 'pro' | 'team';
  settings: Record<string, unknown>;
  createdAt: Date;
}

export interface DeviceSession {
  id: string;
  userId: string;
  deviceType: 'web' | 'mobile' | 'desktop';
  deviceName: string;
  ipAddress: string;
  userAgent: string;
  refreshTokenHash: string;
  expiresAt: Date;
  createdAt: Date;
}

// ==========================================
// Billing & Quotas
// ==========================================

export interface SubscriptionPlan {
  id: string;
  slug: 'free' | 'pro' | 'team';
  name: string;
  priceUsd: number;
  billingInterval: 'month' | 'year';
  features: string[];
  limits: PlanLimits;
}

export interface PlanLimits {
  maxProjects: number;
  maxStorageBytes: number;
  maxTeamMembers: number;
  maxAiRequestsPerDay: number;
  maxDeploymentsPerMonth: number;
  customDomainsEnabled: boolean;
  desktopRuntimeEnabled: boolean;
  prioritySupport: boolean;
}

export interface UsageQuota {
  workspaceId: string;
  periodStart: Date;
  periodEnd: Date;
  projectsUsed: number;
  storageUsedBytes: number;
  aiRequestsUsed: number;
  deploymentsUsed: number;
  overageFlags: string[];
}

// ==========================================
// Jobs
// ==========================================

export type JobType = 
  | 'build' 
  | 'test' 
  | 'preview' 
  | 'sync' 
  | 'deploy' 
  | 'agent_run' 
  | 'auto_fix' 
  | 'ingest_rag';

export interface BackgroundJob {
  id: string;
  type: JobType;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  payload: Record<string, unknown>;
  priority: number;
  attempts: number;
  maxAttempts: number;
  result?: Record<string, unknown>;
  errorMessage?: string;
  scheduledAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
}

// ==========================================
// Analytics
// ==========================================

export interface AnalyticsEvent {
  id: string;
  eventType: string;
  userId?: string;
  workspaceId?: string;
  projectId?: string;
  properties: Record<string, unknown>;
  timestamp: Date;
  sessionId?: string;
}

export interface PlatformMetrics {
  timestamp: Date;
  activeUsers: number;
  projectsCreated: number;
  deploymentsCount: number;
  aiRequestsCount: number;
  avgGenerationLatencyMs: number;
  errorRate: number;
}
