import { 
  RoleTailoredClient, 
  ClientContext, 
  ClientState, 
  BuildConfig, 
  RuntimeConfig, 
  ModelConfig, 
  RuntimePlugin, 
  PlatformAPIs, 
  IPCHandler, 
  ClientEvent, 
  ClientEventHandler 
} from './RoleTailoredClient';

export abstract class BaseClient implements RoleTailoredClient {
  abstract readonly roleId: string;
  abstract readonly roleName: string;
  abstract readonly version: string;
  abstract readonly metadata: any;

  protected context: ClientContext;
  protected state: ClientState = 'uninitialized';
  protected plugins: Map<string, RuntimePlugin> = new Map();
  protected ipcHandlers: Map<string, IPCHandler> = new Map();
  protected eventHandlers: Map<ClientEvent, ClientEventHandler[]> = new Map();

  constructor(context: ClientContext) {
    this.context = context;
  }

  abstract getBuildConfig(): BuildConfig;
  abstract getRuntimeConfig(): RuntimeConfig;
  abstract getModelConfig(): ModelConfig;
  abstract getSystemPrompt(): string;

  async initialize(context: ClientContext): Promise<void> {
    this.state = 'initializing';
    this.context = context;
    // Initialize plugins
    for (const plugin of this.plugins.values()) {
      if (plugin.lifecycle.onInit) {
        await plugin.lifecycle.onInit(this.context as any);
      }
    }
    this.state = 'ready';
    this.emit('init');
  }

  async start(): Promise<void> {
    this.state = 'running';
    this.emit('start');
  }

  async stop(): Promise<void> {
    this.state = 'stopping';
    this.emit('stop');
    this.state = 'stopped';
  }

  async restart(): Promise<void> {
    await this.stop();
    await this.start();
  }

  getState(): ClientState {
    return this.state;
  }

  async registerPlugin(plugin: RuntimePlugin): Promise<void> {
    this.plugins.set(plugin.id, plugin);
    if (plugin.lifecycle.onLoad) {
      await plugin.lifecycle.onLoad(this.context as any);
    }
    this.emit('plugin-load', plugin.id);
  }

  async unregisterPlugin(pluginId: string): Promise<void> {
    const plugin = this.plugins.get(pluginId);
    if (plugin && plugin.lifecycle.onUnload) {
      await plugin.lifecycle.onUnload(this.context as any);
    }
    this.plugins.delete(pluginId);
    this.emit('plugin-unload', pluginId);
  }

  getPlugins(): RuntimePlugin[] {
    return Array.from(this.plugins.values());
  }

  hasPlugin(pluginId: string): boolean {
    return this.plugins.has(pluginId);
  }

  async preprocessInput(input: string): Promise<string> {
    let processedInput = input;
    for (const plugin of this.plugins.values()) {
      if (plugin.lifecycle.onPreProcess) {
        processedInput = await plugin.lifecycle.onPreProcess(this.context as any, processedInput) as string;
      }
    }
    return processedInput;
  }

  async postprocessOutput(output: string): Promise<string> {
    let processedOutput = output;
    for (const plugin of this.plugins.values()) {
      if (plugin.lifecycle.onPostProcess) {
        processedOutput = await plugin.lifecycle.onPostProcess(this.context as any, processedOutput) as string;
      }
    }
    return processedOutput;
  }

  getIPCChannel(): any {
    // To be implemented by platform-specific adapter
    return undefined;
  }

  registerIPCHandler(channel: string, handler: IPCHandler): void {
    this.ipcHandlers.set(channel, handler);
  }

  unregisterIPCHandler(channel: string): void {
    this.ipcHandlers.delete(channel);
  }

  on(event: ClientEvent, handler: ClientEventHandler): () => void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
    return () => {
      const handlers = this.eventHandlers.get(event);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }

  async emit(event: ClientEvent, payload?: unknown): Promise<void> {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      for (const handler of handlers) {
        await handler(payload);
      }
    }
  }

  abstract getPlatformAPIs(): PlatformAPIs;
  abstract hasCapability(capability: any): boolean;
  abstract requestPermission(permission: any): Promise<boolean>;
  abstract updateConfig(config: Partial<RuntimeConfig>): Promise<void>;
}
