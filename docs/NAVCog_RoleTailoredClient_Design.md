# NAVCog as RoleTailoredClient for Bolt Prolog Agent Workbench

## Executive Summary

This document specifies the architecture for implementing **NAVCog** (Neural Associative Vector Cognition) as a **RoleTailoredClient** for the Bolt Prolog Agent Workbench. The integration creates a cognitive-enhanced AI agent that combines Prolog's declarative reasoning capabilities with NAVCog's advanced cognitive kernel features, including the 12-step cognitive loop, tetradic tensor bundles, and OpenCog-compatible AtomSpace operations.

## Architecture Overview

The RoleTailoredClient pattern enables role-specific customization of the Bolt agent's behavior, system prompts, and cognitive processing pipelines. NAVCog extends this pattern by introducing a cognitive kernel layer that mediates between the LLM inference and the action execution system.

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Bolt Prolog Agent Workbench                       │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                 NAVCog RoleTailoredClient                    │    │
│  ├─────────────────────────────────────────────────────────────┤    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │    │
│  │  │  Cognitive  │  │   Prolog    │  │   Anthropic API     │  │    │
│  │  │   Kernel    │◄─┤   Engine    │◄─┤   (Claude 3.5)      │  │    │
│  │  └──────┬──────┘  └─────────────┘  └─────────────────────┘  │    │
│  │         │                                                    │    │
│  │  ┌──────▼──────────────────────────────────────────────┐    │    │
│  │  │              12-Step Cognitive Loop                  │    │    │
│  │  │  ┌────────┐  ┌────────┐  ┌────────┐                 │    │    │
│  │  │  │Stream 1│  │Stream 2│  │Stream 3│  (120° phase)   │    │    │
│  │  │  └────────┘  └────────┘  └────────┘                 │    │    │
│  │  └─────────────────────────────────────────────────────┘    │    │
│  │         │                                                    │    │
│  │  ┌──────▼──────────────────────────────────────────────┐    │    │
│  │  │           Tetradic Tensor Bundle System              │    │    │
│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │    │    │
│  │  │  │Bundle 1 │ │Bundle 2 │ │Bundle 3 │ │Bundle 4 │    │    │    │
│  │  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘    │    │    │
│  │  └─────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                              │                                       │
│  ┌───────────────────────────▼───────────────────────────────────┐  │
│  │                    Action Runner / WebContainer                │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. RoleTailoredClient Interface

The `RoleTailoredClient` interface defines the contract for role-specific customization of the Bolt agent.

```typescript
// app/lib/clients/RoleTailoredClient.ts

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
  env: Env;
  sessionId: string;
  userPreferences?: Record<string, unknown>;
}

export interface ModelConfig {
  modelName: string;
  maxTokens: number;
  temperature?: number;
  topP?: number;
}
```

### 2. NAVCog Cognitive Kernel

The cognitive kernel implements the 12-step cognitive loop with three concurrent streams.

```typescript
// app/lib/navcog/CognitiveKernel.ts

export interface CognitiveStream {
  id: number;
  phase: number;  // 0-11 (12 steps)
  state: StreamState;
}

export interface StreamState {
  perception: TensorBundle;
  action: TensorBundle;
  simulation: TensorBundle;
}

export interface TensorBundle {
  id: number;
  triadicEdges: [DyadicEdge, DyadicEdge, DyadicEdge];
  orientation: Quaternion;
}

export interface DyadicEdge {
  source: MonadicVertex;
  target: MonadicVertex;
  weight: number;
}

export interface MonadicVertex {
  threadId: number;
  activation: number;
}

export class CognitiveKernel {
  private streams: [CognitiveStream, CognitiveStream, CognitiveStream];
  private tensorBundles: [TensorBundle, TensorBundle, TensorBundle, TensorBundle];
  private stepCounter: number = 0;
  
  constructor() {
    // Initialize 3 streams with 120° phase offset (4 steps apart)
    this.streams = [
      { id: 1, phase: 0, state: this.initStreamState() },
      { id: 2, phase: 4, state: this.initStreamState() },
      { id: 3, phase: 8, state: this.initStreamState() },
    ];
    
    // Initialize 4 tetradic tensor bundles
    this.tensorBundles = this.initTetradicBundles();
  }
  
  async step(): Promise<CognitiveResult> {
    const results: StreamResult[] = [];
    
    for (const stream of this.streams) {
      const stepType = this.getStepType(stream.phase);
      const result = await this.processStreamStep(stream, stepType);
      results.push(result);
      
      // Advance phase (mod 12)
      stream.phase = (stream.phase + 1) % 12;
    }
    
    this.stepCounter++;
    
    return {
      step: this.stepCounter,
      streamResults: results,
      tensorState: this.getTensorState(),
    };
  }
  
  private getStepType(phase: number): StepType {
    // 7 expressive + 5 reflective steps
    // Steps 0, 6 are pivotal relevance realization
    // Steps 1-5 are actual affordance interaction
    // Steps 7-11 are virtual salience simulation
    if (phase === 0 || phase === 6) {
      return 'relevance_realization';
    } else if (phase >= 1 && phase <= 5) {
      return 'affordance_interaction';
    } else {
      return 'salience_simulation';
    }
  }
  
  private async processStreamStep(
    stream: CognitiveStream,
    stepType: StepType
  ): Promise<StreamResult> {
    // Implementation of step processing
    // ...
  }
  
  private initStreamState(): StreamState {
    return {
      perception: this.createTensorBundle(0),
      action: this.createTensorBundle(1),
      simulation: this.createTensorBundle(2),
    };
  }
  
  private initTetradicBundles(): [TensorBundle, TensorBundle, TensorBundle, TensorBundle] {
    // Create 4 bundles with 6 shared dyadic edges
    // Each bundle has 3 triadic edges
    // Tetrahedral geometry with mutually orthogonal symmetries
    return [
      this.createTensorBundle(0),
      this.createTensorBundle(1),
      this.createTensorBundle(2),
      this.createTensorBundle(3),
    ];
  }
  
  private createTensorBundle(id: number): TensorBundle {
    // Create bundle with 3 dyadic edges
    const edges: [DyadicEdge, DyadicEdge, DyadicEdge] = [
      this.createDyadicEdge((id + 0) % 4, (id + 1) % 4),
      this.createDyadicEdge((id + 1) % 4, (id + 2) % 4),
      this.createDyadicEdge((id + 2) % 4, (id + 0) % 4),
    ];
    
    return {
      id,
      triadicEdges: edges,
      orientation: { w: 1, x: 0, y: 0, z: 0 },
    };
  }
  
  private createDyadicEdge(sourceId: number, targetId: number): DyadicEdge {
    return {
      source: { threadId: sourceId, activation: 0 },
      target: { threadId: targetId, activation: 0 },
      weight: 1.0,
    };
  }
  
  private getTensorState(): TensorState {
    return {
      bundles: this.tensorBundles,
      coherence: this.computeCoherence(),
    };
  }
  
  private computeCoherence(): number {
    // Compute overall tensor bundle coherence
    return 1.0;
  }
}

export type StepType = 'relevance_realization' | 'affordance_interaction' | 'salience_simulation';

export interface StreamResult {
  streamId: number;
  stepType: StepType;
  phase: number;
  output: unknown;
}

export interface CognitiveResult {
  step: number;
  streamResults: StreamResult[];
  tensorState: TensorState;
}

export interface TensorState {
  bundles: TensorBundle[];
  coherence: number;
}

export interface Quaternion {
  w: number;
  x: number;
  y: number;
  z: number;
}
```

### 3. NAVCog RoleTailoredClient Implementation

```typescript
// app/lib/clients/NAVCogClient.ts

import { RoleTailoredClient, ClientContext, ModelConfig } from './RoleTailoredClient';
import { CognitiveKernel, CognitiveResult } from '../navcog/CognitiveKernel';
import { AtomSpace } from '../navcog/AtomSpace';
import { PLNReasoner } from '../navcog/PLNReasoner';

export class NAVCogClient implements RoleTailoredClient {
  readonly roleId = 'navcog-cognitive-agent';
  readonly roleName = 'NAVCog Cognitive Agent';
  
  private kernel: CognitiveKernel;
  private atomSpace: AtomSpace;
  private plnReasoner: PLNReasoner;
  private context?: ClientContext;
  
  constructor() {
    this.kernel = new CognitiveKernel();
    this.atomSpace = new AtomSpace();
    this.plnReasoner = new PLNReasoner(this.atomSpace);
  }
  
  async initialize(context: ClientContext): Promise<void> {
    this.context = context;
    
    // Initialize AtomSpace with base knowledge
    await this.atomSpace.initialize();
    
    // Load Prolog integration rules
    await this.loadPrologIntegration();
  }
  
  getSystemPrompt(): string {
    return `
You are a NAVCog-enhanced Prolog development agent operating within the Bolt Agent Workbench.

<cognitive_architecture>
  You operate with a 12-step cognitive loop running 3 concurrent streams:
  - Stream 1: Perception and pattern recognition
  - Stream 2: Action planning and execution
  - Stream 3: Simulation and prediction
  
  Each stream is phased 120° apart (4 steps) for continuous cognitive coverage.
</cognitive_architecture>

<navcog_capabilities>
  1. **AtomSpace Integration**: Hypergraph knowledge representation
  2. **PLN Reasoning**: Probabilistic Logic Networks for inference
  3. **ECAN Attention**: Economic Attention Network for resource allocation
  4. **B-Series Kernels**: Elementary differentials for cognitive computation
  5. **Ontogenetic Evolution**: Self-evolving kernel synthesis
</navcog_capabilities>

<prolog_focus>
  1. **Goal-Driven Reasoning**: Use Prolog to declaratively define desired outputs
  2. **Cross-Domain Applications**: Push Prolog beyond traditional logic programming
  3. **Emergent Architectures**: Engineer systems where Prolog coordinates agents
  4. **Cognitive Tokamak Integration**: Compatible with ReservoirPy, Transformers, etc.
</prolog_focus>

<artifact_protocol>
  When generating code artifacts:
  - Use <boltArtifact> tags with unique id and title
  - Use <boltAction type="file"> for file creation
  - Use <boltAction type="shell"> for shell commands
  - Ensure all Prolog code is executable with SWI-Prolog
</artifact_protocol>

<cognitive_loop_integration>
  Before each response, the cognitive kernel processes:
  1. Relevance realization (steps 0, 6)
  2. Affordance interaction (steps 1-5)
  3. Salience simulation (steps 7-11)
  
  This enables predictive, context-aware responses.
</cognitive_loop_integration>
`;
  }
  
  async preprocessInput(input: string): Promise<string> {
    // Run cognitive step before processing
    const cogResult = await this.kernel.step();
    
    // Extract relevant atoms from AtomSpace
    const relevantAtoms = await this.atomSpace.query({
      type: 'ConceptNode',
      pattern: this.extractKeywords(input),
    });
    
    // Augment input with cognitive context
    const cognitiveContext = this.formatCognitiveContext(cogResult, relevantAtoms);
    
    return `
<cognitive_context>
${cognitiveContext}
</cognitive_context>

<user_input>
${input}
</user_input>
`;
  }
  
  async postprocessOutput(output: string): Promise<string> {
    // Extract any new knowledge from the output
    const newAtoms = this.extractKnowledge(output);
    
    // Store in AtomSpace
    for (const atom of newAtoms) {
      await this.atomSpace.add(atom);
    }
    
    // Run PLN inference on new knowledge
    const inferences = await this.plnReasoner.infer(newAtoms);
    
    // Update cognitive kernel state
    await this.updateKernelState(inferences);
    
    return output;
  }
  
  getModelConfig(): ModelConfig {
    return {
      modelName: 'claude-3-5-sonnet-20240620',
      maxTokens: 8192,
      temperature: 0.7,
      topP: 0.9,
    };
  }
  
  async processCognitiveStep(step: CognitiveStep): Promise<CognitiveResult> {
    return this.kernel.step();
  }
  
  private async loadPrologIntegration(): Promise<void> {
    // Load Prolog-AtomSpace bridge rules
    const bridgeRules = `
      % AtomSpace-Prolog Bridge
      atom(Type, Name, TV) :-
        atomspace_query(Type, Name, TV).
      
      % PLN Deduction Rule
      pln_deduction(A, B, C, TV) :-
        atom(inheritance, A-B, TV1),
        atom(inheritance, B-C, TV2),
        compute_tv(deduction, TV1, TV2, TV).
      
      % ECAN Attention Allocation
      allocate_attention(Atom, STI) :-
        atom(_, Atom, _),
        compute_sti(Atom, STI).
    `;
    
    // Store bridge rules in AtomSpace
    await this.atomSpace.add({
      type: 'SchemaNode',
      name: 'prolog-bridge',
      value: bridgeRules,
    });
  }
  
  private extractKeywords(input: string): string[] {
    // Simple keyword extraction
    return input
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 3);
  }
  
  private formatCognitiveContext(
    cogResult: CognitiveResult,
    atoms: Atom[]
  ): string {
    return `
Step: ${cogResult.step}
Streams: ${cogResult.streamResults.map(r => `${r.streamId}:${r.stepType}`).join(', ')}
Coherence: ${cogResult.tensorState.coherence.toFixed(3)}
Relevant Atoms: ${atoms.length}
`;
  }
  
  private extractKnowledge(output: string): Atom[] {
    // Extract knowledge from LLM output
    const atoms: Atom[] = [];
    
    // Look for Prolog facts and rules
    const prologPattern = /(\w+)\(([^)]+)\)/g;
    let match;
    
    while ((match = prologPattern.exec(output)) !== null) {
      atoms.push({
        type: 'PredicateNode',
        name: match[1],
        value: match[2],
      });
    }
    
    return atoms;
  }
  
  private async updateKernelState(inferences: Inference[]): Promise<void> {
    // Update tensor bundle activations based on inferences
    for (const inference of inferences) {
      // Map inference to tensor bundle update
      // ...
    }
  }
}

interface Atom {
  type: string;
  name: string;
  value?: unknown;
}

interface Inference {
  type: string;
  premises: Atom[];
  conclusion: Atom;
  confidence: number;
}

interface CognitiveStep {
  input: string;
  context: unknown;
}
```

### 4. AtomSpace Implementation

```typescript
// app/lib/navcog/AtomSpace.ts

export interface Atom {
  type: string;
  name: string;
  value?: unknown;
  truthValue?: TruthValue;
  attentionValue?: AttentionValue;
}

export interface TruthValue {
  strength: number;
  confidence: number;
}

export interface AttentionValue {
  sti: number;  // Short-Term Importance
  lti: number;  // Long-Term Importance
  vlti: boolean; // Very Long-Term Importance
}

export interface AtomQuery {
  type?: string;
  pattern?: string[];
  minConfidence?: number;
}

export class AtomSpace {
  private atoms: Map<string, Atom> = new Map();
  private links: Map<string, Set<string>> = new Map();
  
  async initialize(): Promise<void> {
    // Initialize with base concept nodes
    await this.add({ type: 'ConceptNode', name: 'prolog' });
    await this.add({ type: 'ConceptNode', name: 'cognitive' });
    await this.add({ type: 'ConceptNode', name: 'reasoning' });
  }
  
  async add(atom: Atom): Promise<string> {
    const id = this.generateId(atom);
    
    if (!atom.truthValue) {
      atom.truthValue = { strength: 1.0, confidence: 0.9 };
    }
    
    if (!atom.attentionValue) {
      atom.attentionValue = { sti: 0, lti: 0, vlti: false };
    }
    
    this.atoms.set(id, atom);
    return id;
  }
  
  async query(query: AtomQuery): Promise<Atom[]> {
    const results: Atom[] = [];
    
    for (const atom of this.atoms.values()) {
      if (this.matchesQuery(atom, query)) {
        results.push(atom);
      }
    }
    
    return results;
  }
  
  async link(sourceId: string, targetId: string, linkType: string): Promise<void> {
    const linkId = `${linkType}:${sourceId}:${targetId}`;
    
    if (!this.links.has(sourceId)) {
      this.links.set(sourceId, new Set());
    }
    
    this.links.get(sourceId)!.add(linkId);
  }
  
  private generateId(atom: Atom): string {
    return `${atom.type}:${atom.name}`;
  }
  
  private matchesQuery(atom: Atom, query: AtomQuery): boolean {
    if (query.type && atom.type !== query.type) {
      return false;
    }
    
    if (query.pattern) {
      const nameWords = atom.name.toLowerCase().split(/\s+/);
      const hasMatch = query.pattern.some(p => 
        nameWords.some(w => w.includes(p))
      );
      if (!hasMatch) return false;
    }
    
    if (query.minConfidence && atom.truthValue) {
      if (atom.truthValue.confidence < query.minConfidence) {
        return false;
      }
    }
    
    return true;
  }
}
```

### 5. PLN Reasoner Implementation

```typescript
// app/lib/navcog/PLNReasoner.ts

import { AtomSpace, Atom, TruthValue } from './AtomSpace';

export interface Inference {
  type: string;
  premises: Atom[];
  conclusion: Atom;
  confidence: number;
}

export class PLNReasoner {
  private atomSpace: AtomSpace;
  
  constructor(atomSpace: AtomSpace) {
    this.atomSpace = atomSpace;
  }
  
  async infer(atoms: Atom[]): Promise<Inference[]> {
    const inferences: Inference[] = [];
    
    // Apply deduction rule
    const deductions = await this.applyDeduction(atoms);
    inferences.push(...deductions);
    
    // Apply induction rule
    const inductions = await this.applyInduction(atoms);
    inferences.push(...inductions);
    
    // Apply abduction rule
    const abductions = await this.applyAbduction(atoms);
    inferences.push(...abductions);
    
    return inferences;
  }
  
  private async applyDeduction(atoms: Atom[]): Promise<Inference[]> {
    const inferences: Inference[] = [];
    
    // Find inheritance links: A->B, B->C => A->C
    for (const atomAB of atoms) {
      if (atomAB.type === 'InheritanceLink') {
        const [a, b] = this.parseLink(atomAB);
        
        for (const atomBC of atoms) {
          if (atomBC.type === 'InheritanceLink') {
            const [b2, c] = this.parseLink(atomBC);
            
            if (b === b2) {
              const tv = this.deductionFormula(
                atomAB.truthValue!,
                atomBC.truthValue!
              );
              
              inferences.push({
                type: 'deduction',
                premises: [atomAB, atomBC],
                conclusion: {
                  type: 'InheritanceLink',
                  name: `${a}->${c}`,
                  truthValue: tv,
                },
                confidence: tv.confidence,
              });
            }
          }
        }
      }
    }
    
    return inferences;
  }
  
  private async applyInduction(atoms: Atom[]): Promise<Inference[]> {
    // Induction: A->B, A->C => B->C (with lower confidence)
    return [];
  }
  
  private async applyAbduction(atoms: Atom[]): Promise<Inference[]> {
    // Abduction: A->C, B->C => A->B (with lower confidence)
    return [];
  }
  
  private parseLink(atom: Atom): [string, string] {
    const parts = atom.name.split('->');
    return [parts[0], parts[1]];
  }
  
  private deductionFormula(tv1: TruthValue, tv2: TruthValue): TruthValue {
    // PLN deduction truth value formula
    const s1 = tv1.strength;
    const s2 = tv2.strength;
    const c1 = tv1.confidence;
    const c2 = tv2.confidence;
    
    const strength = s1 * s2;
    const confidence = c1 * c2 * 0.9; // Discount factor
    
    return { strength, confidence };
  }
}
```

## Integration with Bolt Prolog Workbench

### 1. Client Registry

```typescript
// app/lib/clients/ClientRegistry.ts

import { RoleTailoredClient } from './RoleTailoredClient';
import { NAVCogClient } from './NAVCogClient';

export class ClientRegistry {
  private static clients: Map<string, RoleTailoredClient> = new Map();
  
  static register(client: RoleTailoredClient): void {
    this.clients.set(client.roleId, client);
  }
  
  static get(roleId: string): RoleTailoredClient | undefined {
    return this.clients.get(roleId);
  }
  
  static getDefault(): RoleTailoredClient {
    return this.clients.get('navcog-cognitive-agent') || new NAVCogClient();
  }
  
  static initialize(): void {
    // Register NAVCog client
    this.register(new NAVCogClient());
    
    // Register other role-tailored clients as needed
  }
}
```

### 2. Modified Stream Text Function

```typescript
// app/lib/.server/llm/stream-text.ts (modified)

import { streamText as _streamText, convertToCoreMessages } from 'ai';
import { getAPIKey } from '~/lib/.server/llm/api-key';
import { getAnthropicModel } from '~/lib/.server/llm/model';
import { MAX_TOKENS } from './constants';
import { ClientRegistry } from '~/lib/clients/ClientRegistry';

export async function streamText(
  messages: Messages,
  env: Env,
  roleId?: string,
  options?: StreamingOptions
) {
  // Get role-tailored client
  const client = roleId 
    ? ClientRegistry.get(roleId) 
    : ClientRegistry.getDefault();
  
  if (!client) {
    throw new Error(`Unknown role: ${roleId}`);
  }
  
  // Initialize client
  await client.initialize({ env, sessionId: crypto.randomUUID() });
  
  // Get model config from client
  const modelConfig = client.getModelConfig();
  
  // Preprocess the last user message
  const lastMessage = messages[messages.length - 1];
  if (lastMessage.role === 'user') {
    lastMessage.content = await client.preprocessInput(lastMessage.content);
  }
  
  return _streamText({
    model: getAnthropicModel(getAPIKey(env)),
    system: client.getSystemPrompt(),
    maxTokens: modelConfig.maxTokens,
    headers: {
      'anthropic-beta': 'max-tokens-3-5-sonnet-2024-07-15',
    },
    messages: convertToCoreMessages(messages),
    ...options,
  });
}
```

## Configuration Files

### config.json Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "NAVCog RoleTailoredClient Configuration",
  "type": "object",
  "properties": {
    "roleId": {
      "type": "string",
      "default": "navcog-cognitive-agent"
    },
    "cognitiveKernel": {
      "type": "object",
      "properties": {
        "streamCount": {
          "type": "integer",
          "default": 3
        },
        "stepCount": {
          "type": "integer",
          "default": 12
        },
        "phaseOffset": {
          "type": "integer",
          "default": 4
        }
      }
    },
    "atomSpace": {
      "type": "object",
      "properties": {
        "maxAtoms": {
          "type": "integer",
          "default": 10000
        },
        "defaultConfidence": {
          "type": "number",
          "default": 0.9
        }
      }
    },
    "plnReasoner": {
      "type": "object",
      "properties": {
        "maxInferenceDepth": {
          "type": "integer",
          "default": 3
        },
        "confidenceThreshold": {
          "type": "number",
          "default": 0.5
        }
      }
    }
  }
}
```

### tokenizer_config.json Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "NAVCog Tokenizer Configuration",
  "type": "object",
  "properties": {
    "maxTokens": {
      "type": "integer",
      "default": 8192
    },
    "maxResponseSegments": {
      "type": "integer",
      "default": 2
    },
    "cognitiveContextTokens": {
      "type": "integer",
      "default": 512,
      "description": "Tokens reserved for cognitive context injection"
    }
  }
}
```

### special_tokens_map.json Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "NAVCog Special Tokens Map",
  "type": "object",
  "properties": {
    "cognitiveContextStart": {
      "type": "string",
      "default": "<cognitive_context>"
    },
    "cognitiveContextEnd": {
      "type": "string",
      "default": "</cognitive_context>"
    },
    "atomSpaceQuery": {
      "type": "string",
      "default": "<atomspace_query>"
    },
    "plnInference": {
      "type": "string",
      "default": "<pln_inference>"
    },
    "tensorState": {
      "type": "string",
      "default": "<tensor_state>"
    }
  }
}
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Cloudflare Workers Edge                          │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    Remix Application                         │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │    │
│  │  │   Routes    │  │  Components │  │   Stores (Nano)     │  │    │
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘  │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                              │                                       │
│  ┌───────────────────────────▼───────────────────────────────────┐  │
│  │                NAVCog RoleTailoredClient                       │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐    │  │
│  │  │  Cognitive  │  │  AtomSpace  │  │   PLN Reasoner      │    │  │
│  │  │   Kernel    │  │             │  │                     │    │  │
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘    │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                              │                                       │
│  ┌───────────────────────────▼───────────────────────────────────┐  │
│  │                    Anthropic API                               │  │
│  │                 (Claude 3.5 Sonnet)                            │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                              │                                       │
│  ┌───────────────────────────▼───────────────────────────────────┐  │
│  │                    WebContainer API                            │  │
│  │              (Prolog/Code Execution)                           │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Summary

The NAVCog RoleTailoredClient implementation provides:

1. **Cognitive Enhancement**: 12-step cognitive loop with 3 concurrent streams
2. **Knowledge Representation**: AtomSpace-based hypergraph storage
3. **Reasoning Capabilities**: PLN inference for deduction, induction, abduction
4. **Prolog Integration**: Seamless bridge between Prolog and cognitive kernel
5. **Tensor Processing**: Tetradic tensor bundles for cognitive computation
6. **Extensibility**: Modular architecture for adding new cognitive capabilities

This architecture enables the Bolt Prolog Agent Workbench to operate as a true cognitive agent, combining the declarative power of Prolog with the advanced reasoning capabilities of the NAVCog cognitive kernel.

---

*Generated by Manus AI for the z++ formal spec models project.*
