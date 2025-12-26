/**
 * Platform Adapter Interface
 * 
 * This module defines the interface for platform-specific adapters that enable
 * the RoleTailoredClient to run on different platforms (desktop, web, mobile, etc.).
 */

import { 
  PlatformAPIs, 
  PlatformCapability, 
  PlatformPermission,
  IPCChannel,
  FileSystemAPI,
  NetworkAPI,
  StorageAPI,
  ClipboardAPI,
  NotificationAPI,
  DialogAPI,
  ShellAPI,
  WindowAPI,
  SystemAPI
} from '../../core/RoleTailoredClient';

// ============================================================================
// Platform Adapter Interface
// ============================================================================

export interface PlatformAdapter {
  /** Platform identifier */
  readonly platformId: string;
  
  /** Platform name */
  readonly platformName: string;
  
  /** Platform version */
  readonly platformVersion: string;
  
  /** Initialize the platform adapter */
  initialize(): Promise<void>;
  
  /** Shutdown the platform adapter */
  shutdown(): Promise<void>;
  
  /** Get platform APIs */
  getAPIs(): PlatformAPIs;
  
  /** Check if platform has a capability */
  hasCapability(capability: PlatformCapability): boolean;
  
  /** Request a platform permission */
  requestPermission(permission: PlatformPermission): Promise<boolean>;
  
  /** Get IPC channel (if available) */
  getIPCChannel(): IPCChannel | undefined;
}

// ============================================================================
// Desktop Adapter (Electron/Tauri)
// ============================================================================

export class DesktopAdapter implements PlatformAdapter {
  readonly platformId = 'desktop';
  readonly platformName = 'Desktop';
  readonly platformVersion = '1.0.0';
  
  private apis: PlatformAPIs = {};
  private ipcChannel?: IPCChannel;
  private capabilities: Set<PlatformCapability> = new Set([
    'filesystem',
    'network',
    'storage',
    'clipboard',
    'notifications',
    'dialogs',
    'shell',
    'window',
    'system',
    'ipc',
    'tray',
    'updater',
  ]);
  
  async initialize(): Promise<void> {
    // Initialize platform-specific APIs
    this.apis = {
      fs: this.createFileSystemAPI(),
      network: this.createNetworkAPI(),
      storage: this.createStorageAPI(),
      clipboard: this.createClipboardAPI(),
      notifications: this.createNotificationAPI(),
      dialogs: this.createDialogAPI(),
      shell: this.createShellAPI(),
      window: this.createWindowAPI(),
      system: this.createSystemAPI(),
    };
    
    // Initialize IPC channel
    this.ipcChannel = this.createIPCChannel();
  }
  
  async shutdown(): Promise<void> {
    // Cleanup resources
  }
  
  getAPIs(): PlatformAPIs {
    return this.apis;
  }
  
  hasCapability(capability: PlatformCapability): boolean {
    return this.capabilities.has(capability);
  }
  
  async requestPermission(permission: PlatformPermission): Promise<boolean> {
    // Desktop apps typically have full permissions
    return true;
  }
  
  getIPCChannel(): IPCChannel | undefined {
    return this.ipcChannel;
  }
  
  private createFileSystemAPI(): FileSystemAPI {
    return {
      async readFile(path: string): Promise<Uint8Array> {
        // Implementation depends on Electron/Tauri
        throw new Error('Not implemented');
      },
      async writeFile(path: string, data: Uint8Array): Promise<void> {
        throw new Error('Not implemented');
      },
      async readDir(path: string): Promise<string[]> {
        throw new Error('Not implemented');
      },
      async mkdir(path: string): Promise<void> {
        throw new Error('Not implemented');
      },
      async remove(path: string): Promise<void> {
        throw new Error('Not implemented');
      },
      async exists(path: string): Promise<boolean> {
        throw new Error('Not implemented');
      },
      async stat(path: string): Promise<any> {
        throw new Error('Not implemented');
      },
    };
  }
  
  private createNetworkAPI(): NetworkAPI {
    return {
      async fetch(url: string, options?: RequestInit): Promise<Response> {
        return globalThis.fetch(url, options);
      },
      websocket(url: string): WebSocket {
        return new WebSocket(url);
      },
    };
  }
  
  private createStorageAPI(): StorageAPI {
    const store = new Map<string, unknown>();
    return {
      async get<T>(key: string): Promise<T | undefined> {
        return store.get(key) as T | undefined;
      },
      async set<T>(key: string, value: T): Promise<void> {
        store.set(key, value);
      },
      async delete(key: string): Promise<void> {
        store.delete(key);
      },
      async clear(): Promise<void> {
        store.clear();
      },
      async keys(): Promise<string[]> {
        return Array.from(store.keys());
      },
    };
  }
  
  private createClipboardAPI(): ClipboardAPI {
    return {
      async read(): Promise<string> {
        throw new Error('Not implemented');
      },
      async write(text: string): Promise<void> {
        throw new Error('Not implemented');
      },
      async readImage(): Promise<Uint8Array | null> {
        throw new Error('Not implemented');
      },
      async writeImage(data: Uint8Array): Promise<void> {
        throw new Error('Not implemented');
      },
    };
  }
  
  private createNotificationAPI(): NotificationAPI {
    return {
      async show(title: string, options?: any): Promise<void> {
        throw new Error('Not implemented');
      },
      async requestPermission(): Promise<boolean> {
        return true;
      },
    };
  }
  
  private createDialogAPI(): DialogAPI {
    return {
      async open(options: any): Promise<string[] | null> {
        throw new Error('Not implemented');
      },
      async save(options: any): Promise<string | null> {
        throw new Error('Not implemented');
      },
      async message(options: any): Promise<string> {
        throw new Error('Not implemented');
      },
    };
  }
  
  private createShellAPI(): ShellAPI {
    return {
      async execute(command: string, args?: string[]): Promise<any> {
        throw new Error('Not implemented');
      },
      async openExternal(url: string): Promise<void> {
        throw new Error('Not implemented');
      },
      async openPath(path: string): Promise<void> {
        throw new Error('Not implemented');
      },
    };
  }
  
  private createWindowAPI(): WindowAPI {
    return {
      async minimize(): Promise<void> {
        throw new Error('Not implemented');
      },
      async maximize(): Promise<void> {
        throw new Error('Not implemented');
      },
      async restore(): Promise<void> {
        throw new Error('Not implemented');
      },
      async close(): Promise<void> {
        throw new Error('Not implemented');
      },
      async setTitle(title: string): Promise<void> {
        throw new Error('Not implemented');
      },
      async setSize(width: number, height: number): Promise<void> {
        throw new Error('Not implemented');
      },
      async setPosition(x: number, y: number): Promise<void> {
        throw new Error('Not implemented');
      },
      async setFullscreen(fullscreen: boolean): Promise<void> {
        throw new Error('Not implemented');
      },
      async setAlwaysOnTop(alwaysOnTop: boolean): Promise<void> {
        throw new Error('Not implemented');
      },
      async center(): Promise<void> {
        throw new Error('Not implemented');
      },
      async focus(): Promise<void> {
        throw new Error('Not implemented');
      },
      async show(): Promise<void> {
        throw new Error('Not implemented');
      },
      async hide(): Promise<void> {
        throw new Error('Not implemented');
      },
    };
  }
  
  private createSystemAPI(): SystemAPI {
    return {
      platform(): string {
        return process.platform;
      },
      arch(): string {
        return process.arch;
      },
      version(): string {
        return process.version;
      },
      hostname(): string {
        return require('os').hostname();
      },
      cpus(): number {
        return require('os').cpus().length;
      },
      memory(): { total: number; free: number } {
        const os = require('os');
        return { total: os.totalmem(), free: os.freemem() };
      },
      uptime(): number {
        return require('os').uptime();
      },
    };
  }
  
  private createIPCChannel(): IPCChannel {
    const handlers = new Map<string, (data: unknown) => void>();
    return {
      async send(channel: string, data: unknown): Promise<void> {
        // Send to main process
      },
      async invoke<T>(channel: string, data: unknown): Promise<T> {
        // Invoke main process and wait for response
        throw new Error('Not implemented');
      },
      on(channel: string, handler: (data: unknown) => void): () => void {
        handlers.set(channel, handler);
        return () => handlers.delete(channel);
      },
    };
  }
}

// ============================================================================
// Web Adapter (Browser)
// ============================================================================

export class WebAdapter implements PlatformAdapter {
  readonly platformId = 'web';
  readonly platformName = 'Web Browser';
  readonly platformVersion = '1.0.0';
  
  private apis: PlatformAPIs = {};
  private capabilities: Set<PlatformCapability> = new Set([
    'network',
    'storage',
    'clipboard',
    'notifications',
  ]);
  
  async initialize(): Promise<void> {
    this.apis = {
      network: this.createNetworkAPI(),
      storage: this.createStorageAPI(),
      clipboard: this.createClipboardAPI(),
      notifications: this.createNotificationAPI(),
    };
  }
  
  async shutdown(): Promise<void> {
    // Cleanup resources
  }
  
  getAPIs(): PlatformAPIs {
    return this.apis;
  }
  
  hasCapability(capability: PlatformCapability): boolean {
    return this.capabilities.has(capability);
  }
  
  async requestPermission(permission: PlatformPermission): Promise<boolean> {
    switch (permission) {
      case 'notifications':
        const result = await Notification.requestPermission();
        return result === 'granted';
      case 'clipboard-read':
      case 'clipboard-write':
        try {
          await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
          return true;
        } catch {
          return false;
        }
      default:
        return false;
    }
  }
  
  getIPCChannel(): IPCChannel | undefined {
    return undefined; // Web doesn't have IPC
  }
  
  private createNetworkAPI(): NetworkAPI {
    return {
      async fetch(url: string, options?: RequestInit): Promise<Response> {
        return globalThis.fetch(url, options);
      },
      websocket(url: string): WebSocket {
        return new WebSocket(url);
      },
    };
  }
  
  private createStorageAPI(): StorageAPI {
    return {
      async get<T>(key: string): Promise<T | undefined> {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : undefined;
      },
      async set<T>(key: string, value: T): Promise<void> {
        localStorage.setItem(key, JSON.stringify(value));
      },
      async delete(key: string): Promise<void> {
        localStorage.removeItem(key);
      },
      async clear(): Promise<void> {
        localStorage.clear();
      },
      async keys(): Promise<string[]> {
        return Object.keys(localStorage);
      },
    };
  }
  
  private createClipboardAPI(): ClipboardAPI {
    return {
      async read(): Promise<string> {
        return navigator.clipboard.readText();
      },
      async write(text: string): Promise<void> {
        await navigator.clipboard.writeText(text);
      },
      async readImage(): Promise<Uint8Array | null> {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          if (item.types.includes('image/png')) {
            const blob = await item.getType('image/png');
            return new Uint8Array(await blob.arrayBuffer());
          }
        }
        return null;
      },
      async writeImage(data: Uint8Array): Promise<void> {
        const blob = new Blob([data], { type: 'image/png' });
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
      },
    };
  }
  
  private createNotificationAPI(): NotificationAPI {
    return {
      async show(title: string, options?: NotificationOptions): Promise<void> {
        new Notification(title, options);
      },
      async requestPermission(): Promise<boolean> {
        const result = await Notification.requestPermission();
        return result === 'granted';
      },
    };
  }
}

// ============================================================================
// Edge Adapter (Cloudflare Workers, Vercel Edge, etc.)
// ============================================================================

export class EdgeAdapter implements PlatformAdapter {
  readonly platformId = 'edge';
  readonly platformName = 'Edge Runtime';
  readonly platformVersion = '1.0.0';
  
  private apis: PlatformAPIs = {};
  private capabilities: Set<PlatformCapability> = new Set([
    'network',
    'storage',
  ]);
  
  async initialize(): Promise<void> {
    this.apis = {
      network: this.createNetworkAPI(),
      storage: this.createStorageAPI(),
    };
  }
  
  async shutdown(): Promise<void> {
    // Cleanup resources
  }
  
  getAPIs(): PlatformAPIs {
    return this.apis;
  }
  
  hasCapability(capability: PlatformCapability): boolean {
    return this.capabilities.has(capability);
  }
  
  async requestPermission(permission: PlatformPermission): Promise<boolean> {
    // Edge runtimes have limited permissions
    return false;
  }
  
  getIPCChannel(): IPCChannel | undefined {
    return undefined;
  }
  
  private createNetworkAPI(): NetworkAPI {
    return {
      async fetch(url: string, options?: RequestInit): Promise<Response> {
        return globalThis.fetch(url, options);
      },
      websocket(url: string): WebSocket {
        throw new Error('WebSocket not supported in edge runtime');
      },
    };
  }
  
  private createStorageAPI(): StorageAPI {
    // Use KV storage in edge runtime
    return {
      async get<T>(key: string): Promise<T | undefined> {
        // Implementation depends on edge runtime (Cloudflare KV, etc.)
        throw new Error('Not implemented');
      },
      async set<T>(key: string, value: T): Promise<void> {
        throw new Error('Not implemented');
      },
      async delete(key: string): Promise<void> {
        throw new Error('Not implemented');
      },
      async clear(): Promise<void> {
        throw new Error('Not implemented');
      },
      async keys(): Promise<string[]> {
        throw new Error('Not implemented');
      },
    };
  }
}

// ============================================================================
// Platform Adapter Factory
// ============================================================================

export function createPlatformAdapter(platform: string): PlatformAdapter {
  switch (platform) {
    case 'desktop':
    case 'desktop-windows':
    case 'desktop-macos':
    case 'desktop-linux':
      return new DesktopAdapter();
    case 'web':
    case 'web-pwa':
    case 'web-spa':
      return new WebAdapter();
    case 'edge':
    case 'edge-cloudflare':
    case 'edge-vercel':
      return new EdgeAdapter();
    default:
      throw new Error(`Unknown platform: ${platform}`);
  }
}
