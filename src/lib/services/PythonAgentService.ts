import { spawn } from 'child_process';
import path from 'path';
import { AgentRole } from '@/types/agents';

export const PYTHON_AGENT_MODEL = 'python-agent-gguf';

export class PythonAgentError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  constructor(message: string, statusCode = 500, code = 'PYTHON_AGENT_ERROR') {
    super(message);
    this.name = 'PythonAgentError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface RecalledMemoryItem {
  id: string;
  title: string;
  memoryType: string;
  content: string;
  relevanceScore: number;
  pinned?: boolean;
}

export interface GgufModelInfo {
  filename: string;
  path: string;
  sizeBytes: number;
  sizeMB: number;
  sha256Prefix: string;
  valid: boolean;
  version: number | null;
  tensorCount: number;
  kvCount: number;
  architecture: string;
  modelName: string;
  contextLength: number | null;
  isStarterArtifact: boolean;
  metadata: Record<string, any>;
  error: string | null;
}

export interface PersistentMemoryStats {
  dbPath: string;
  dbSizeBytes: number;
  dbSizeKB: number;
  episodicCount: number;
  semanticCount: number;
  pinnedCount: number;
}

const PYTHON_BIN = process.env.PYTHON_BIN?.trim() || 'python3';
const AGENT_SCRIPT = path.resolve(process.cwd(), 'python_agent', 'agent_engine.py');

export async function runPythonCommand<T = any>(
  command: string,
  payload: Record<string, any> = {},
  timeoutMs = 45000
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const child = spawn(PYTHON_BIN, [AGENT_SCRIPT], {
      cwd: process.cwd(),
      env: process.env,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: false,
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill('SIGTERM');
        reject(new PythonAgentError(`Python agent timed out after ${timeoutMs}ms`, 504, 'PYTHON_TIMEOUT'));
      }
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
    });

    child.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new PythonAgentError(`Failed to spawn Python agent: ${err.message}`, 500, 'PYTHON_SPAWN_ERROR'));
      }
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);

      if (code !== 0) {
        const msg = stderr.trim() || stdout.trim() || `Python agent exited with code ${code}`;
        reject(new PythonAgentError(msg, 500, 'PYTHON_EXECUTION_ERROR'));
        return;
      }

      try {
        const parsed = JSON.parse(stdout || '{}');
        resolve(parsed as T);
      } catch (parseErr: any) {
        reject(
          new PythonAgentError(
            `Python agent returned invalid JSON: ${parseErr?.message || 'parse error'}`,
            500,
            'PYTHON_INVALID_JSON'
          )
        );
      }
    });

    child.stdin.write(JSON.stringify({ command, payload }));
    child.stdin.end();
  });
}

export async function createLiveStripePaymentLink(params: {
  productName: string;
  amountCents: number;
  currency?: string;
  recurringInterval?: 'month' | 'year' | null;
}): Promise<{
  stripeConfigured: boolean;
  instantStripeLink: string | null;
  stripePriceId: string | null;
  note: string;
}> {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    return {
      stripeConfigured: false,
      instantStripeLink: null,
      stripePriceId: null,
      note: 'STRIPE_SECRET_KEY is not configured on the server. Add STRIPE_SECRET_KEY to mint live tokenized Stripe Payment Links.',
    };
  }

  try {
    const currency = (params.currency || 'usd').toLowerCase();
    const productBody = new URLSearchParams({
      name: params.productName.slice(0, 120),
    });
    const prodRes = await fetch('https://api.stripe.com/v1/products', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: productBody.toString(),
    });
    const prodJson = await prodRes.json();
    if (!prodRes.ok || !prodJson?.id) {
      throw new Error(prodJson?.error?.message || 'Stripe product creation failed');
    }

    const priceParams: Record<string, string> = {
      product: prodJson.id,
      unit_amount: String(Math.max(100, Math.round(params.amountCents))),
      currency,
    };
    if (params.recurringInterval) {
      priceParams['recurring[interval]'] = params.recurringInterval;
    }
    const priceRes = await fetch('https://api.stripe.com/v1/prices', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(priceParams).toString(),
    });
    const priceJson = await priceRes.json();
    if (!priceRes.ok || !priceJson?.id) {
      throw new Error(priceJson?.error?.message || 'Stripe price creation failed');
    }

    const linkRes = await fetch('https://api.stripe.com/v1/payment_links', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'line_items[0][price]': priceJson.id,
        'line_items[0][quantity]': '1',
      }).toString(),
    });
    const linkJson = await linkRes.json();
    if (!linkRes.ok || !linkJson?.url) {
      throw new Error(linkJson?.error?.message || 'Stripe payment link creation failed');
    }

    return {
      stripeConfigured: true,
      instantStripeLink: linkJson.url,
      stripePriceId: priceJson.id,
      note: 'Live Stripe Payment Link minted via Stripe API.',
    };
  } catch (err: any) {
    return {
      stripeConfigured: true,
      instantStripeLink: null,
      stripePriceId: null,
      note: `Stripe API error: ${err?.message || 'Unable to mint Payment Link'}`,
    };
  }
}

export interface AgentChatRequest {
  agentRole: AgentRole | string;
  agentName: string;
  message: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  context?: string;
  preferredModel?: string;
  useWebSearch?: boolean;
  useMemoryRecall?: boolean;
  sessionId?: string;
}

export interface ProjectPlanRequest {
  objective: string;
  businessType?: string;
  targetMarket?: string;
  budget?: number;
}

export interface TaskExecutionRequest {
  agentRole: AgentRole | string;
  agentName: string;
  taskTitle: string;
  taskDescription: string;
  taskPriority?: string;
  contextData?: any;
}

export class PythonAgentService {
  private static instance: PythonAgentService;

  public static getInstance(): PythonAgentService {
    if (!PythonAgentService.instance) {
      PythonAgentService.instance = new PythonAgentService();
    }
    return PythonAgentService.instance;
  }

  public async getStatus(testPing = false): Promise<{
    success: boolean;
    aiConfigured: boolean;
    pythonAgentReady: boolean;
    pythonVersion: string;
    activeModel: string;
    activeGguf: GgufModelInfo | null;
    ggufModels: GgufModelInfo[];
    modelsDir: string;
    runtimeCapabilities: {
      hasLlamaCppPython: boolean;
      llamaCliBin: string | null;
      llamaServerUrl: string | null;
    };
    memoryStats: PersistentMemoryStats;
    pingResult: {
      ok: boolean;
      success: boolean;
      model: string;
      message: string;
      latencyMs: number;
    } | null;
  }> {
    return runPythonCommand('status', { test: testPing });
  }

  public async verifyConnection(): Promise<{
    success: boolean;
    ok: boolean;
    model: string;
    message: string;
    latencyMs: number;
  }> {
    const start = Date.now();
    try {
      const st = await this.getStatus(true);
      if (st.pingResult) {
        return {
          success: Boolean(st.pingResult.success),
          ok: Boolean(st.pingResult.ok),
          model: st.pingResult.model,
          message: st.pingResult.message,
          latencyMs: st.pingResult.latencyMs,
        };
      }
      return {
        success: true,
        ok: true,
        model: st.activeModel,
        message: 'Python GGUF Agent operational.',
        latencyMs: Date.now() - start,
      };
    } catch (error: any) {
      return {
        success: false,
        ok: false,
        model: PYTHON_AGENT_MODEL,
        message: error?.message || 'Python agent check failed',
        latencyMs: Date.now() - start,
      };
    }
  }

  public async chatWithAgent(request: AgentChatRequest): Promise<{
    text: string;
    model: string;
    runtimeMode?: string;
    recalledMemories?: RecalledMemoryItem[];
    memoryStats?: PersistentMemoryStats;
    groundingSources?: GroundingSource[];
    usage?: any;
  }> {
    return runPythonCommand('chat', request as any);
  }

  public async generateAutonomousProjectPlan(request: ProjectPlanRequest): Promise<{
    model?: string;
    projectName: string;
    description: string;
    targetMarket: string;
    valueProposition: string;
    revenueStreams: string[];
    keyFeatures: string[];
    complianceRequirements: string[];
    tasks: Array<{
      title: string;
      description: string;
      assignedRole: AgentRole;
      priority: 'low' | 'medium' | 'high' | 'critical';
      estimatedHours: number;
      deliverables: string[];
    }>;
  }> {
    return runPythonCommand('plan', request as any);
  }

  public async executeAgentTask(request: TaskExecutionRequest): Promise<{
    status: 'completed' | 'in_progress' | 'failed';
    summary: string;
    deliverables: Array<{ title: string; content: string; type: 'code' | 'document' | 'analysis' | 'checklist' }>;
    codeSnippets?: Array<{ filename: string; language: string; code: string }>;
    metrics: { executionTimeMs: number; tokensUsed?: number; model: string };
    recalledMemories?: RecalledMemoryItem[];
  }> {
    return runPythonCommand('execute', request as any);
  }

  public async mineScrapBank(request: {
    rawInput: string;
    fileCount?: number;
    contextNotes?: string;
  }) {
    return runPythonCommand<any>('mine_scraps', request as any);
  }

  public async generateRealTalkForecast(params: {
    opportunityName: string;
    targetNiche: string;
    pricingModel: string;
    baselineConversionRate?: number;
  }) {
    return runPythonCommand<any>('forecast_profit', params as any);
  }

  public async runHunterCloserCycle(params: {
    niche: string;
    location: string;
    offerDescription: string;
  }) {
    const cycle = await runPythonCommand<any>('sales_hunter', params as any);
    const stripePayment = await createLiveStripePaymentLink({
      productName: `${params.niche} — ${cycle?.builderDemoOutput?.demoSiteName || 'AI Retainer'}`,
      amountCents: 49700,
      recurringInterval: 'month',
    });

    return {
      ...cycle,
      paymentAgentStripeLink: {
        ...stripePayment,
        pricingTerms: params.offerDescription,
      },
    };
  }

  public async deliberateCouncilTriage(params: {
    inboundType: string;
    senderInfo: string;
    rawMessage: string;
  }) {
    return runPythonCommand<any>('council_triage', params as any);
  }

  public async listMemories(search = '', limit = 60) {
    return runPythonCommand<any>('memory_list', { search, limit });
  }

  public async addMemory(payload: {
    title: string;
    content: string;
    memoryType?: string;
    agentScope?: string;
    keywords?: string;
    importance?: number;
    pinned?: boolean;
  }) {
    return runPythonCommand<any>('memory_add', payload);
  }

  public async deleteMemory(id: string) {
    return runPythonCommand<any>('memory_delete', { id });
  }

  public async clearEpisodes() {
    return runPythonCommand<any>('memory_clear_episodes', {});
  }

  public async listGgufModels() {
    return runPythonCommand<any>('gguf_list', {});
  }

  public async selectGgufModel(filename: string) {
    return runPythonCommand<any>('gguf_select', { filename });
  }

  public async createStarterGguf(filename: string, modelName?: string) {
    return runPythonCommand<any>('gguf_create_starter', { filename, modelName });
  }
}

export const pythonAgentService = PythonAgentService.getInstance();
