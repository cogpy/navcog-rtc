export interface RoleTailoredClient {
  /** Unique identifier for this client role */
  readonly roleId: string;
  
  /** Human-readable name for the role */
  readonly roleName: string;
  
  /** Get the system prompt for this role */
  getSystemPrompt(): string;
  
  /** Pre-process user input before sending to LLM */
  preprocessInput(input: string): Promise<string>;
  
  /** Post-process LLM output before action execution */
  postprocessOutput(output: string): Promise<string>;
  
  /** Get role-specific model configuration */
  getModelConfig(): ModelConfig;
  
  /** Initialize the client with context */
  initialize(context: ClientContext): Promise<void>;
  
  /** Handle cognitive loop step (NAVCog specific) */
  processCognitiveStep?(step: CognitiveStep): Promise<CognitiveResult>;
}

export interface ClientContext {
  env: any; // Replace with actual Env type
  sessionId: string;
  userPreferences?: Record<string, unknown>;
}

export interface ModelConfig {
  modelName: string;
  maxTokens: number;
  temperature?: number;
  topP?: number;
}

export interface CognitiveStep {
  input: string;
  context: unknown;
}

export interface CognitiveResult {
  step: number;
  streamResults: any[]; // Replace with actual StreamResult type
  tensorState: any; // Replace with actual TensorState type
}
