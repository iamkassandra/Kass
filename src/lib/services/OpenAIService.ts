import {
  pythonAgentService,
  createLiveStripePaymentLink,
  PYTHON_AGENT_MODEL,
  type GroundingSource,
  type AgentChatRequest,
  type ProjectPlanRequest,
  type TaskExecutionRequest,
} from './PythonAgentService';

export const OPENAI_MODEL = PYTHON_AGENT_MODEL;
export const GEMINI_MODEL = PYTHON_AGENT_MODEL;

export function isOpenAIConfigured(): boolean {
  return false;
}

export function isGeminiConfigured(): boolean {
  return false;
}

export function isPythonAgentConfigured(): boolean {
  return true;
}

export function getActiveModelLabel(): string {
  return PYTHON_AGENT_MODEL;
}

export {
  createLiveStripePaymentLink,
  type GroundingSource,
  type AgentChatRequest,
  type ProjectPlanRequest,
  type TaskExecutionRequest,
};

export const openAIService = pythonAgentService;
export default pythonAgentService;
