/**
 * NAVCog Configuration Definition
 * 
 * This module provides the type-safe configuration definition for NAVCog projects.
 */

import { 
  BuildConfig, 
  RuntimeConfig, 
  ModelConfig, 
  CognitiveConfig, 
  AtomSpaceConfig, 
  PLNConfig, 
  LoggingConfig 
} from './RoleTailoredClient';

// ============================================================================
// Configuration Types
// ============================================================================

export interface NAVCogConfig {
  /** Application metadata */
  app: AppConfig;
  
  /** Build targets configuration */
  targets: TargetsConfig;
  
  /** Build configuration */
  build: BuildOptions;
  
  /** Runtime configuration */
  runtime: RuntimeOptions;
  
  /** Plugins to load */
  plugins: string[];
  
  /** Environment variables */
  env: Record<string, string>;
}

export interface AppConfig {
  name: string;
  version: string;
  identifier: string;
  description: string;
  author: string;
  license: string;
  homepage?: string;
  repository?: string;
}

export interface TargetsConfig {
  desktop?: DesktopTargetConfig;
  web?: WebTargetConfig;
  mobile?: MobileTargetConfig;
  server?: ServerTargetConfig;
  edge?: EdgeTargetConfig;
  embedded?: EmbeddedTargetConfig;
}

export interface DesktopTargetConfig {
  enabled: boolean;
  platforms: ('windows' | 'macos' | 'linux')[];
  framework: 'electron' | 'tauri' | 'neutralino';
  window: WindowConfig;
  tray?: TrayConfig;
  updater?: UpdaterConfig;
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
}

export interface TrayConfig {
  enabled: boolean;
  icon: string;
  tooltip: string;
}

export interface UpdaterConfig {
  enabled: boolean;
  endpoint: string;
  checkOnStartup: boolean;
}

export interface WebTargetConfig {
  enabled: boolean;
  pwa?: PWAConfig;
  serviceWorker?: ServiceWorkerConfig;
}

export interface PWAConfig {
  enabled: boolean;
  name: string;
  shortName: string;
  description: string;
  startUrl: string;
  display: 'fullscreen' | 'standalone' | 'minimal-ui' | 'browser';
  backgroundColor: string;
  themeColor: string;
}

export interface ServiceWorkerConfig {
  enabled: boolean;
  strategies: CacheStrategyConfig[];
}

export interface CacheStrategyConfig {
  pattern: string;
  strategy: 'cache-first' | 'network-first' | 'stale-while-revalidate';
}

export interface MobileTargetConfig {
  enabled: boolean;
  framework: 'capacitor' | 'react-native';
  ios?: IOSConfig;
  android?: AndroidConfig;
}

export interface IOSConfig {
  bundleId: string;
  teamId: string;
  deploymentTarget: string;
  capabilities: string[];
}

export interface AndroidConfig {
  packageName: string;
  minSdkVersion: number;
  targetSdkVersion: number;
  permissions: string[];
}

export interface ServerTargetConfig {
  enabled: boolean;
  runtime: 'node' | 'deno' | 'bun';
  port: number;
  host: string;
  cluster?: ClusterConfig;
}

export interface ClusterConfig {
  enabled: boolean;
  workers: number | 'auto';
}

export interface EdgeTargetConfig {
  enabled: boolean;
  runtime: 'cloudflare' | 'vercel' | 'deno-deploy';
  routes: EdgeRouteConfig[];
}

export interface EdgeRouteConfig {
  pattern: string;
  handler: string;
}

export interface EmbeddedTargetConfig {
  enabled: boolean;
  wasm?: WASMConfig;
}

export interface WASMConfig {
  optimize: boolean;
  simd: boolean;
  threads: boolean;
  memory: { initial: number; maximum: number };
}

export interface BuildOptions {
  outDir: string;
  sourceMaps: boolean;
  minify: MinifyOptions;
  bundle: BundleOptions;
  assets: AssetConfig[];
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
}

export interface AssetConfig {
  src: string;
  dest: string;
}

export interface RuntimeOptions {
  model: ModelConfig;
  cognitive?: CognitiveConfig;
  atomSpace?: AtomSpaceConfig;
  pln?: PLNConfig;
  logging: LoggingConfig;
}

// ============================================================================
// Configuration Helper
// ============================================================================

/**
 * Define a NAVCog configuration with type safety and validation.
 * 
 * @example
 * ```ts
 * // navcog.config.ts
 * import { defineConfig } from '@navcog/role-tailored-client';
 * 
 * export default defineConfig({
 *   app: {
 *     name: 'My Agent',
 *     version: '1.0.0',
 *     // ...
 *   },
 *   // ...
 * });
 * ```
 */
export function defineConfig(config: NAVCogConfig): NAVCogConfig {
  // Validate required fields
  if (!config.app?.name) {
    throw new Error('NAVCog config: app.name is required');
  }
  if (!config.app?.version) {
    throw new Error('NAVCog config: app.version is required');
  }
  if (!config.app?.identifier) {
    throw new Error('NAVCog config: app.identifier is required');
  }

  // Apply defaults
  const defaultConfig: Partial<NAVCogConfig> = {
    targets: {},
    build: {
      outDir: './dist',
      sourceMaps: true,
      minify: {
        enabled: true,
        removeComments: true,
        removeWhitespace: true,
        mangleNames: true,
        treeshake: true,
      },
      bundle: {
        format: 'esm',
        splitting: true,
        external: [],
        alias: {},
      },
      assets: [],
    },
    runtime: {
      model: {
        modelName: 'claude-3-5-sonnet-20240620',
        maxTokens: 8192,
        temperature: 0.7,
      },
      logging: {
        level: 'info',
        format: 'pretty',
        destination: 'console',
      },
    },
    plugins: [],
    env: {},
  };

  // Merge configs
  return {
    ...defaultConfig,
    ...config,
    build: {
      ...defaultConfig.build,
      ...config.build,
    },
    runtime: {
      ...defaultConfig.runtime,
      ...config.runtime,
    },
  } as NAVCogConfig;
}

/**
 * Load configuration from file.
 */
export async function loadConfig(configPath: string = 'navcog.config.ts'): Promise<NAVCogConfig> {
  try {
    // Dynamic import of config file
    const configModule = await import(configPath);
    return configModule.default || configModule;
  } catch (error) {
    throw new Error(`Failed to load config from ${configPath}: ${error}`);
  }
}

/**
 * Resolve configuration for a specific build target.
 */
export function resolveTargetConfig(
  config: NAVCogConfig, 
  target: keyof TargetsConfig
): NAVCogConfig {
  const targetConfig = config.targets[target];
  
  if (!targetConfig?.enabled) {
    throw new Error(`Target '${target}' is not enabled in configuration`);
  }

  return {
    ...config,
    // Add target-specific overrides here
  };
}
