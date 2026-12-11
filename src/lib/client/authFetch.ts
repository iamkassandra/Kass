export interface GgufModelCapabilitiesItem {
  filename: string;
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
  error: string | null;
}

export interface PersistentMemoryStatsClient {
  dbPath: string;
  dbSizeBytes: number;
  dbSizeKB: number;
  episodicCount: number;
  semanticCount: number;
  pinnedCount: number;
}

export interface ServerCapabilities {
  aiConfigured: boolean;
  pythonAgentReady?: boolean;
  pythonVersion?: string;
  geminiConfigured?: boolean;
  openaiConfigured?: boolean;
  stripeConfigured: boolean;
  githubConfigured: boolean;
  emailConfigured: boolean;
  activeModel: string;
  activeGguf?: GgufModelCapabilitiesItem | null;
  ggufModels?: GgufModelCapabilitiesItem[];
  modelsDir?: string;
  runtimeCapabilities?: {
    hasLlamaCppPython: boolean;
    llamaCliBin: string | null;
    llamaServerUrl: string | null;
  };
  memoryStats?: PersistentMemoryStatsClient;
  models?: {
    gemini?: string;
    openai?: string;
  };
  configuredGithubRepo?: string | null;
  pingResult?: {
    ok: boolean;
    model: string;
    latencyMs?: number;
    message?: string;
    error?: string;
  } | null;
}

export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem('auth_token');
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  return fetch(input, {
    ...init,
    headers,
    credentials: 'include',
  });
}
