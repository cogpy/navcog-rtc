/**
 * RoleTailoredClient - Standalone Build Target Interface
 * 
 * This interface defines a fully customizable client that can function as a
 * standalone build target similar to Electron or Tauri applications.
 * 
 * Build Targets Supported:
 * - Desktop (Windows, macOS, Linux)
 * - Web (PWA, SPA)
 * - Mobile (iOS, Android via Capacitor/React Native)
 * - Server (Node.js, Deno, Bun)
 * - Edge (Cloudflare Workers, Vercel Edge)
 * - Embedded (WebAssembly, WASI)
 */

// ============================================================================
// Core Type Definitions
// ============================================================================

export type BuildTarget = 
  | 'desktop-windows'
  | 'desktop-macos'
  | 'desktop-linux'
  | 'web-pwa'
  | 'web-spa'
  | 'mobile-ios'
  | 'mobile-android'
  | 'server-node'
  | 'server-deno'
  | 'server-bun'
  | 'edge-cloudflare'
  | 'edge-vercel'
  | 'embedded-wasm'
  | 'embedded-wasi';

export type RuntimeEnvironment = 
  | 'browser'
  | 'node'
  | 'deno'
  | 'bun'
  | 'worker'
  | 'wasm'
  | 'native';

export type PluginLifecycle = 
  | 'pre-init'
  | 'init'
  | 'post-init'
  | 'pre-process'
  | 'process'
  | 'post-process'
  | 'pre-shutdown'
  | 'shutdown';

// ============================================================================
// Configuration Interfaces
// ============================================================================

export interface BuildConfig {
  /** Target platform for the build */
  target: BuildTarget;
  
  /** Output directory for build artifacts */
  outDir: string;
  
  /** Entry point file */
  entry: string;
  
  /** Enable source maps */
  sourceMaps: boolean;
  
  /** Minification options */
  minify: MinifyOptions;
  
  /** Bundle options */
  bundle: BundleOptions;
  
  /** Platform-specific options */
  platform: PlatformOptions;
  
  /** Environment variables to inject */
  env: Record<string, string>;
  
  /** Assets to include */
  assets: AssetConfig[];
  
  /** Plugins to apply during build */
  plugins: BuildPlugin[];
}

export interface MinifyOptions {
  enabled: boolean;
  removeComments: boolean;
  removeWhitespace: boolean;
  mangleNames: boolean;
  treeshake: boolean;
}

export interface BundleOptions {
  format: 'esm' | 'cjs' | 'iife' | 'umd';
  splitting: boolean;
  external: string[];
  alias: Record<string, string>;
  define: Record<string, string>;
}

export interface PlatformOptions {
  /** Desktop-specific options (Electron/Tauri-like) */
  desktop?: DesktopOptions;
  
  /** Mobile-specific options */
  mobile?: MobileOptions;
  
  /** Web-specific options */
  web?: WebOptions;
  
  /** Server-specific options */
  server?: ServerOptions;
  
  /** Edge-specific options */
  edge?: EdgeOptions;
  
  /** Embedded-specific options */
  embedded?: EmbeddedOptions;
}

export interface DesktopOptions {
  /** Window configuration */
  window: WindowConfig;
  
  /** Application metadata */
  appInfo: AppInfo;
  
  /** Native module bindings */
  nativeModules: NativeModuleConfig[];
  
  /** System tray configuration */
  tray?: TrayConfig;
  
  /** Auto-updater configuration */
  updater?: UpdaterConfig;
  
  /** Code signing configuration */
  signing?: SigningConfig;
}

export interface WindowConfig {
  title: string;
  width: number;
  height: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  resizable: boolean;
  fullscreen: boolean;
  transparent: boolean;
  frame: boolean;
  alwaysOnTop: boolean;
  skipTaskbar: boolean;
  icon?: string;
}

export interface AppInfo {
  name: string;
  version: string;
  identifier: string;
  description: string;
  author: string;
  license: string;
  homepage?: string;
  repository?: string;
}

export interface NativeModuleConfig {
  name: string;
  path: string;
  platforms: BuildTarget[];
  prebuilt?: boolean;
}

export interface TrayConfig {
  icon: string;
  tooltip: string;
  menu: TrayMenuItem[];
}

export interface TrayMenuItem {
  label: string;
  action: string;
  accelerator?: string;
  enabled?: boolean;
  visible?: boolean;
  submenu?: TrayMenuItem[];
}

export interface UpdaterConfig {
  endpoint: string;
  publicKey: string;
  checkOnStartup: boolean;
  interval: number;
}

export interface SigningConfig {
  identity: string;
  entitlements?: string;
  hardened?: boolean;
  notarize?: boolean;
}

export interface MobileOptions {
  /** iOS-specific configuration */
  ios?: {
    bundleId: string;
    teamId: string;
    deploymentTarget: string;
    capabilities: string[];
    entitlements: Record<string, unknown>;
  };
  
  /** Android-specific configuration */
  android?: {
    packageName: string;
    minSdkVersion: number;
    targetSdkVersion: number;
    permissions: string[];
    features: string[];
  };
}

export interface WebOptions {
  /** Service worker configuration */
  serviceWorker?: ServiceWorkerConfig;
  
  /** PWA manifest */
  manifest?: PWAManifest;
  
  /** CSP headers */
  csp?: string;
  
  /** Base URL */
  baseUrl: string;
}

export interface ServiceWorkerConfig {
  enabled: boolean;
  scope: string;
  updateViaCache: 'all' | 'imports' | 'none';
  strategies: CacheStrategy[];
}

export interface CacheStrategy {
  pattern: string;
  strategy: 'cache-first' | 'network-first' | 'stale-while-revalidate';
  maxAge?: number;
}

export interface PWAManifest {
  name: string;
  shortName: string;
  description: string;
  startUrl: string;
  display: 'fullscreen' | 'standalone' | 'minimal-ui' | 'browser';
  backgroundColor: string;
  themeColor: string;
  icons: PWAIcon[];
}

export interface PWAIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: 'any' | 'maskable' | 'monochrome';
}

export interface ServerOptions {
  /** Runtime to target */
  runtime: 'node' | 'deno' | 'bun';
  
  /** Port to listen on */
  port: number;
  
  /** Host to bind to */
  host: string;
  
  /** Enable clustering */
  cluster?: ClusterConfig;
  
  /** SSL configuration */
  ssl?: SSLConfig;
}

export interface ClusterConfig {
  enabled: boolean;
  workers: number | 'auto';
  sticky: boolean;
}

export interface SSLConfig {
  cert: string;
  key: string;
  ca?: string;
}

export interface EdgeOptions {
  /** Edge runtime to target */
  runtime: 'cloudflare' | 'vercel' | 'deno-deploy' | 'netlify';
  
  /** Routes configuration */
  routes: EdgeRoute[];
  
  /** KV namespaces */
  kvNamespaces?: KVNamespace[];
  
  /** Durable objects */
  durableObjects?: DurableObjectConfig[];
}

export interface EdgeRoute {
  pattern: string;
  handler: string;
  methods?: string[];
}

export interface KVNamespace {
  binding: string;
  id: string;
  preview_id?: string;
}

export interface DurableObjectConfig {
  name: string;
  class: string;
  script?: string;
}

export interface EmbeddedOptions {
  /** WASM-specific options */
  wasm?: {
    optimize: boolean;
    simd: boolean;
    threads: boolean;
    memory: { initial: number; maximum: number };
  };
  
  /** WASI-specific options */
  wasi?: {
    preopens: Record<string, string>;
    env: Record<string, string>;
    args: string[];
  };
}

export interface AssetConfig {
  /** Source path or glob pattern */
  src: string;
  
  /** Destination path */
  dest: string;
  
  /** Transform function */
  transform?: (content: Buffer) => Buffer | Promise<Buffer>;
}

// ============================================================================
// Plugin System
// ============================================================================

export interface BuildPlugin {
  /** Plugin name */
  name: string;
  
  /** Plugin version */
  version: string;
  
  /** Lifecycle hooks */
  hooks: PluginHooks;
  
  /** Plugin configuration */
  config?: Record<string, unknown>;
}

export interface PluginHooks {
  /** Called before build starts */
  preBuild?: (context: BuildContext) => Promise<void>;
  
  /** Called during build */
  build?: (context: BuildContext) => Promise<void>;
  
  /** Called after build completes */
  postBuild?: (context: BuildContext) => Promise<void>;
  
  /** Transform source files */
  transform?: (code: string, id: string) => Promise<TransformResult>;
  
  /** Resolve module imports */
  resolveId?: (source: string, importer?: string) => Promise<string | null>;
  
  /** Load module content */
  load?: (id: string) => Promise<string | null>;
  
  /** Generate additional files */
  generateBundle?: (bundle: OutputBundle) => Promise<void>;
}

export interface BuildContext {
  config: BuildConfig;
  target: BuildTarget;
  mode: 'development' | 'production';
  env: Record<string, string>;
  logger: Logger;
  cache: BuildCache;
}

export interface TransformResult {
  code: string;
  map?: string;
}

export interface OutputBundle {
  [fileName: string]: OutputChunk | OutputAsset;
}

export interface OutputChunk {
  type: 'chunk';
  code: string;
  map?: string;
  fileName: string;
  imports: string[];
  exports: string[];
}

export interface OutputAsset {
  type: 'asset';
  source: string | Buffer;
  fileName: string;
}

export interface Logger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
  debug(message: string): void;
}

export interface BuildCache {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  has(key: string): Promise<boolean>;
  delete(key: string): Promise<boolean>;
  clear(): Promise<void>;
}

// ============================================================================
// Runtime Plugin System
// ============================================================================

export interface RuntimePlugin {
  /** Plugin identifier */
  id: string;
  
  /** Plugin name */
  name: string;
  
  /** Plugin version */
  version: string;
  
  /** Plugin dependencies */
  dependencies?: string[];
  
  /** Lifecycle hooks */
  lifecycle: RuntimeLifecycleHooks;
  
  /** Exported services */
  services?: ServiceDefinition[];
  
  /** Event handlers */
  events?: EventHandler[];
  
  /** Configuration schema */
  configSchema?: JSONSchema;
}

export interface RuntimeLifecycleHooks {
  /** Called when plugin is loaded */
  onLoad?: (context: RuntimeContext) => Promise<void>;
  
  /** Called when plugin is initialized */
  onInit?: (context: RuntimeContext) => Promise<void>;
  
  /** Called when plugin is ready */
  onReady?: (context: RuntimeContext) => Promise<void>;
  
  /** Called before each request/message */
  onPreProcess?: (context: RuntimeContext, input: unknown) => Promise<unknown>;
  
  /** Called after each request/message */
  onPostProcess?: (context: RuntimeContext, output: unknown) => Promise<unknown>;
  
  /** Called when plugin is being unloaded */
  onUnload?: (context: RuntimeContext) => Promise<void>;
  
  /** Called on error */
  onError?: (context: RuntimeContext, error: Error) => Promise<void>;
}

export interface RuntimeContext {
  /** Current runtime environment */
  runtime: RuntimeEnvironment;
  
  /** Plugin configuration */
  config: Record<string, unknown>;
  
  /** Service registry */
  services: ServiceRegistry;
  
  /** Event bus */
  events: EventBus;
  
  /** State store */
  state: StateStore;
  
  /** Logger */
  logger: Logger;
  
  /** IPC channel (for desktop/mobile) */
  ipc?: IPCChannel;
}

export interface ServiceDefinition {
  name: string;
  implementation: new () => unknown;
  singleton?: boolean;
  lazy?: boolean;
}

export interface ServiceRegistry {
  register<T>(name: string, service: T): void;
  get<T>(name: string): T | undefined;
  has(name: string): boolean;
  unregister(name: string): boolean;
}

export interface EventHandler {
  event: string;
  handler: (payload: unknown) => Promise<void>;
  priority?: number;
}

export interface EventBus {
  emit(event: string, payload?: unknown): Promise<void>;
  on(event: string, handler: (payload: unknown) => Promise<void>): () => void;
  once(event: string, handler: (payload: unknown) => Promise<void>): () => void;
  off(event: string, handler?: (payload: unknown) => Promise<void>): void;
}

export interface StateStore {
  get<T>(key: string): T | undefined;
  set<T>(key: string, value: T): void;
  delete(key: string): boolean;
  clear(): void;
  subscribe(key: string, callback: (value: unknown) => void): () => void;
}

export interface IPCChannel {
  send(channel: string, data: unknown): Promise<void>;
  invoke<T>(channel: string, data: unknown): Promise<T>;
  on(channel: string, handler: (data: unknown) => void): () => void;
}

export interface JSONSchema {
  type: string;
  properties?: Record<string, JSONSchema>;
  required?: string[];
  additionalProperties?: boolean;
  items?: JSONSchema;
  enum?: unknown[];
  default?: unknown;
}

// ============================================================================
// Main RoleTailoredClient Interface
// ============================================================================

export interface RoleTailoredClient {
  // -------------------------------------------------------------------------
  // Identity
  // -------------------------------------------------------------------------
  
  /** Unique identifier for this client role */
  readonly roleId: string;
  
  /** Human-readable name for the role */
  readonly roleName: string;
  
  /** Version of the client */
  readonly version: string;
  
  /** Client metadata */
  readonly metadata: ClientMetadata;
  
  // -------------------------------------------------------------------------
  // Configuration
  // -------------------------------------------------------------------------
  
  /** Get the build configuration */
  getBuildConfig(): BuildConfig;
  
  /** Get the runtime configuration */
  getRuntimeConfig(): RuntimeConfig;
  
  /** Get the model configuration */
  getModelConfig(): ModelConfig;
  
  /** Update configuration at runtime */
  updateConfig(config: Partial<RuntimeConfig>): Promise<void>;
  
  // -------------------------------------------------------------------------
  // Lifecycle
  // -------------------------------------------------------------------------
  
  /** Initialize the client */
  initialize(context: ClientContext): Promise<void>;
  
  /** Start the client */
  start(): Promise<void>;
  
  /** Stop the client */
  stop(): Promise<void>;
  
  /** Restart the client */
  restart(): Promise<void>;
  
  /** Get current lifecycle state */
  getState(): ClientState;
  
  // -------------------------------------------------------------------------
  // Plugin Management
  // -------------------------------------------------------------------------
  
  /** Register a runtime plugin */
  registerPlugin(plugin: RuntimePlugin): Promise<void>;
  
  /** Unregister a runtime plugin */
  unregisterPlugin(pluginId: string): Promise<void>;
  
  /** Get registered plugins */
  getPlugins(): RuntimePlugin[];
  
  /** Check if plugin is registered */
  hasPlugin(pluginId: string): boolean;
  
  // -------------------------------------------------------------------------
  // Processing
  // -------------------------------------------------------------------------
  
  /** Get the system prompt */
  getSystemPrompt(): string;
  
  /** Pre-process user input */
  preprocessInput(input: string): Promise<string>;
  
  /** Post-process LLM output */
  postprocessOutput(output: string): Promise<string>;
  
  /** Process cognitive step (NAVCog specific) */
  processCognitiveStep?(step: CognitiveStep): Promise<CognitiveResult>;
  
  // -------------------------------------------------------------------------
  // IPC & Communication
  // -------------------------------------------------------------------------
  
  /** Get IPC channel (desktop/mobile only) */
  getIPCChannel(): IPCChannel | undefined;
  
  /** Register IPC handler */
  registerIPCHandler(channel: string, handler: IPCHandler): void;
  
  /** Unregister IPC handler */
  unregisterIPCHandler(channel: string): void;
  
  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------
  
  /** Subscribe to client events */
  on(event: ClientEvent, handler: ClientEventHandler): () => void;
  
  /** Emit client event */
  emit(event: ClientEvent, payload?: unknown): Promise<void>;
  
  // -------------------------------------------------------------------------
  // Customization Hooks
  // -------------------------------------------------------------------------
  
  /** Custom prompt builder */
  buildPrompt?: PromptBuilder;
  
  /** Custom response parser */
  parseResponse?: ResponseParser;
  
  /** Custom action handler */
  handleAction?: ActionHandler;
  
  /** Custom error handler */
  handleError?: ErrorHandler;
  
  // -------------------------------------------------------------------------
  // Platform Integration
  // -------------------------------------------------------------------------
  
  /** Get platform-specific APIs */
  getPlatformAPIs(): PlatformAPIs;
  
  /** Check platform capability */
  hasCapability(capability: PlatformCapability): boolean;
  
  /** Request platform permission */
  requestPermission(permission: PlatformPermission): Promise<boolean>;
}

// ============================================================================
// Supporting Types
// ============================================================================

export interface ClientMetadata {
  author: string;
  description: string;
  license: string;
  homepage?: string;
  repository?: string;
  keywords?: string[];
  icon?: string;
}

export interface RuntimeConfig {
  /** Model configuration */
  model: ModelConfig;
  
  /** Cognitive kernel configuration */
  cognitive?: CognitiveConfig;
  
  /** AtomSpace configuration */
  atomSpace?: AtomSpaceConfig;
  
  /** PLN configuration */
  pln?: PLNConfig;
  
  /** Logging configuration */
  logging: LoggingConfig;
  
  /** Telemetry configuration */
  telemetry?: TelemetryConfig;
  
  /** Feature flags */
  features: Record<string, boolean>;
}

export interface ModelConfig {
  modelName: string;
  maxTokens: number;
  temperature?: number;
  topP?: number;
  topK?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  stopSequences?: string[];
}

export interface CognitiveConfig {
  /** Number of concurrent streams */
  streamCount: number;
  
  /** Steps per cognitive cycle */
  stepCount: number;
  
  /** Phase offset between streams */
  phaseOffset: number;
  
  /** Tensor bundle configuration */
  tensorBundles: TensorBundleConfig;
}

export interface TensorBundleConfig {
  /** Number of bundles */
  count: number;
  
  /** Edges per bundle */
  edgesPerBundle: number;
  
  /** Initial coherence threshold */
  coherenceThreshold: number;
}

export interface AtomSpaceConfig {
  /** Maximum atoms */
  maxAtoms: number;
  
  /** Default truth value confidence */
  defaultConfidence: number;
  
  /** Attention allocation budget */
  attentionBudget: number;
  
  /** Persistence backend */
  persistence?: 'memory' | 'sqlite' | 'postgres' | 'redis';
}

export interface PLNConfig {
  /** Maximum inference depth */
  maxInferenceDepth: number;
  
  /** Confidence threshold */
  confidenceThreshold: number;
  
  /** Enabled rules */
  enabledRules: string[];
}

export interface LoggingConfig {
  level: 'debug' | 'info' | 'warn' | 'error';
  format: 'json' | 'text' | 'pretty';
  destination: 'console' | 'file' | 'remote';
  file?: string;
  remote?: string;
}

export interface TelemetryConfig {
  enabled: boolean;
  endpoint: string;
  sampleRate: number;
  includeMetrics: boolean;
  includeTraces: boolean;
}

export interface ClientContext {
  env: Record<string, string>;
  sessionId: string;
  userId?: string;
  userPreferences?: Record<string, unknown>;
  runtime: RuntimeEnvironment;
  buildTarget: BuildTarget;
}

export type ClientState = 
  | 'uninitialized'
  | 'initializing'
  | 'ready'
  | 'running'
  | 'stopping'
  | 'stopped'
  | 'error';

export type ClientEvent = 
  | 'init'
  | 'ready'
  | 'start'
  | 'stop'
  | 'error'
  | 'config-change'
  | 'plugin-load'
  | 'plugin-unload'
  | 'cognitive-step'
  | 'message-received'
  | 'message-sent';

export type ClientEventHandler = (payload?: unknown) => Promise<void> | void;

export type IPCHandler = (data: unknown) => Promise<unknown> | unknown;

export type PromptBuilder = (context: PromptContext) => Promise<string>;

export type ResponseParser = (response: string) => Promise<ParsedResponse>;

export type ActionHandler = (action: Action) => Promise<ActionResult>;

export type ErrorHandler = (error: Error, context: ErrorContext) => Promise<void>;

export interface PromptContext {
  systemPrompt: string;
  userInput: string;
  history: Message[];
  cognitiveState?: CognitiveState;
  relevantAtoms?: Atom[];
}

export interface ParsedResponse {
  text: string;
  actions: Action[];
  artifacts: Artifact[];
  metadata?: Record<string, unknown>;
}

export interface Action {
  type: string;
  payload: unknown;
}

export interface ActionResult {
  success: boolean;
  output?: unknown;
  error?: Error;
}

export interface Artifact {
  id: string;
  title: string;
  type: string;
  content: string;
}

export interface ErrorContext {
  phase: string;
  input?: unknown;
  output?: unknown;
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface CognitiveState {
  step: number;
  streams: StreamState[];
  tensorCoherence: number;
}

export interface StreamState {
  id: number;
  phase: number;
  type: 'perception' | 'action' | 'simulation';
}

export interface Atom {
  type: string;
  name: string;
  value?: unknown;
  truthValue?: { strength: number; confidence: number };
}

export interface CognitiveStep {
  input: string;
  context: unknown;
}

export interface CognitiveResult {
  step: number;
  streamResults: unknown[];
  tensorState: unknown;
}

// ============================================================================
// Platform APIs
// ============================================================================

export interface PlatformAPIs {
  /** File system access */
  fs?: FileSystemAPI;
  
  /** Network access */
  network?: NetworkAPI;
  
  /** Storage access */
  storage?: StorageAPI;
  
  /** Clipboard access */
  clipboard?: ClipboardAPI;
  
  /** Notification access */
  notifications?: NotificationAPI;
  
  /** Dialog access */
  dialogs?: DialogAPI;
  
  /** Shell access */
  shell?: ShellAPI;
  
  /** Window management */
  window?: WindowAPI;
  
  /** System info */
  system?: SystemAPI;
}

export interface FileSystemAPI {
  readFile(path: string): Promise<Uint8Array>;
  writeFile(path: string, data: Uint8Array): Promise<void>;
  readDir(path: string): Promise<string[]>;
  mkdir(path: string): Promise<void>;
  remove(path: string): Promise<void>;
  exists(path: string): Promise<boolean>;
  stat(path: string): Promise<FileStat>;
}

export interface FileStat {
  size: number;
  isFile: boolean;
  isDirectory: boolean;
  created: Date;
  modified: Date;
}

export interface NetworkAPI {
  fetch(url: string, options?: RequestInit): Promise<Response>;
  websocket(url: string): WebSocket;
}

export interface StorageAPI {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  keys(): Promise<string[]>;
}

export interface ClipboardAPI {
  read(): Promise<string>;
  write(text: string): Promise<void>;
  readImage(): Promise<Uint8Array | null>;
  writeImage(data: Uint8Array): Promise<void>;
}

export interface NotificationAPI {
  show(title: string, options?: NotificationOptions): Promise<void>;
  requestPermission(): Promise<boolean>;
}

export interface NotificationOptions {
  body?: string;
  icon?: string;
  silent?: boolean;
  tag?: string;
}

export interface DialogAPI {
  open(options: OpenDialogOptions): Promise<string[] | null>;
  save(options: SaveDialogOptions): Promise<string | null>;
  message(options: MessageDialogOptions): Promise<string>;
}

export interface OpenDialogOptions {
  title?: string;
  defaultPath?: string;
  filters?: FileFilter[];
  multiple?: boolean;
  directory?: boolean;
}

export interface SaveDialogOptions {
  title?: string;
  defaultPath?: string;
  filters?: FileFilter[];
}

export interface FileFilter {
  name: string;
  extensions: string[];
}

export interface MessageDialogOptions {
  title?: string;
  message: string;
  type?: 'info' | 'warning' | 'error' | 'question';
  buttons?: string[];
  defaultButton?: number;
}

export interface ShellAPI {
  execute(command: string, args?: string[]): Promise<ShellResult>;
  openExternal(url: string): Promise<void>;
  openPath(path: string): Promise<void>;
}

export interface ShellResult {
  code: number;
  stdout: string;
  stderr: string;
}

export interface WindowAPI {
  minimize(): Promise<void>;
  maximize(): Promise<void>;
  restore(): Promise<void>;
  close(): Promise<void>;
  setTitle(title: string): Promise<void>;
  setSize(width: number, height: number): Promise<void>;
  setPosition(x: number, y: number): Promise<void>;
  setFullscreen(fullscreen: boolean): Promise<void>;
  setAlwaysOnTop(alwaysOnTop: boolean): Promise<void>;
  center(): Promise<void>;
  focus(): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
}

export interface SystemAPI {
  platform(): string;
  arch(): string;
  version(): string;
  hostname(): string;
  cpus(): number;
  memory(): { total: number; free: number };
  uptime(): number;
}

export type PlatformCapability = 
  | 'filesystem'
  | 'network'
  | 'storage'
  | 'clipboard'
  | 'notifications'
  | 'dialogs'
  | 'shell'
  | 'window'
  | 'system'
  | 'ipc'
  | 'tray'
  | 'updater';

export type PlatformPermission = 
  | 'filesystem-read'
  | 'filesystem-write'
  | 'network'
  | 'clipboard-read'
  | 'clipboard-write'
  | 'notifications'
  | 'shell-execute'
  | 'shell-open';
