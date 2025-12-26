import { defineConfig } from './src/core/config';

export default defineConfig({
  // ============================================================================
  // Application Metadata
  // ============================================================================
  app: {
    name: 'NAVCog Agent',
    version: '1.0.0',
    identifier: 'com.navcog.agent',
    description: 'A cognitive AI agent powered by NAVCog',
    author: 'Manus AI',
    license: 'MIT',
    homepage: 'https://github.com/cogpy/navcog-role-tailored-client',
  },

  // ============================================================================
  // Build Targets
  // ============================================================================
  targets: {
    // Desktop targets (Electron/Tauri-like)
    desktop: {
      enabled: true,
      platforms: ['windows', 'macos', 'linux'],
      framework: 'tauri', // 'electron' | 'tauri' | 'neutralino'
      window: {
        title: 'NAVCog Agent',
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        resizable: true,
        fullscreen: false,
        transparent: false,
        frame: true,
        alwaysOnTop: false,
      },
      tray: {
        enabled: true,
        icon: './assets/tray-icon.png',
        tooltip: 'NAVCog Agent',
      },
      updater: {
        enabled: true,
        endpoint: 'https://releases.navcog.ai/updates',
        checkOnStartup: true,
      },
    },

    // Web targets (PWA/SPA)
    web: {
      enabled: true,
      pwa: {
        enabled: true,
        name: 'NAVCog Agent',
        shortName: 'NAVCog',
        description: 'A cognitive AI agent',
        startUrl: '/',
        display: 'standalone',
        backgroundColor: '#1a1a2e',
        themeColor: '#6366f1',
      },
      serviceWorker: {
        enabled: true,
        strategies: [
          { pattern: '/api/*', strategy: 'network-first' },
          { pattern: '/assets/*', strategy: 'cache-first' },
          { pattern: '/*', strategy: 'stale-while-revalidate' },
        ],
      },
    },

    // Mobile targets (Capacitor/React Native)
    mobile: {
      enabled: true,
      framework: 'capacitor', // 'capacitor' | 'react-native'
      ios: {
        bundleId: 'com.navcog.agent',
        teamId: 'TEAM_ID',
        deploymentTarget: '14.0',
        capabilities: ['push-notifications', 'background-fetch'],
      },
      android: {
        packageName: 'com.navcog.agent',
        minSdkVersion: 24,
        targetSdkVersion: 34,
        permissions: ['INTERNET', 'VIBRATE'],
      },
    },

    // Server targets (Node/Deno/Bun)
    server: {
      enabled: true,
      runtime: 'node', // 'node' | 'deno' | 'bun'
      port: 3000,
      host: '0.0.0.0',
      cluster: {
        enabled: true,
        workers: 'auto',
      },
    },

    // Edge targets (Cloudflare/Vercel)
    edge: {
      enabled: true,
      runtime: 'cloudflare', // 'cloudflare' | 'vercel' | 'deno-deploy'
      routes: [
        { pattern: '/api/*', handler: 'api' },
        { pattern: '/*', handler: 'app' },
      ],
    },

    // Embedded targets (WASM/WASI)
    embedded: {
      enabled: true,
      wasm: {
        optimize: true,
        simd: true,
        threads: false,
        memory: { initial: 256, maximum: 1024 },
      },
    },
  },

  // ============================================================================
  // Build Configuration
  // ============================================================================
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
      alias: {
        '@': './src',
        '@core': './src/core',
        '@plugins': './src/plugins',
        '@platform': './src/platform',
      },
    },
    assets: [
      { src: './assets/**/*', dest: './dist/assets' },
      { src: './public/**/*', dest: './dist/public' },
    ],
  },

  // ============================================================================
  // Runtime Configuration
  // ============================================================================
  runtime: {
    model: {
      modelName: 'claude-3-5-sonnet-20240620',
      maxTokens: 8192,
      temperature: 0.7,
      topP: 0.9,
    },
    cognitive: {
      streamCount: 3,
      stepCount: 12,
      phaseOffset: 4,
      tensorBundles: {
        count: 4,
        edgesPerBundle: 3,
        coherenceThreshold: 0.8,
      },
    },
    atomSpace: {
      maxAtoms: 10000,
      defaultConfidence: 0.9,
      attentionBudget: 1000,
      persistence: 'memory',
    },
    pln: {
      maxInferenceDepth: 3,
      confidenceThreshold: 0.5,
      enabledRules: ['deduction', 'induction', 'abduction'],
    },
    logging: {
      level: 'info',
      format: 'pretty',
      destination: 'console',
    },
  },

  // ============================================================================
  // Plugins
  // ============================================================================
  plugins: [
    // Core plugins (always loaded)
    '@navcog/plugin-cognitive-kernel',
    '@navcog/plugin-atomspace',
    '@navcog/plugin-pln-reasoner',

    // Optional plugins
    '@navcog/plugin-prolog-bridge',
    '@navcog/plugin-reservoir-esn',
    '@navcog/plugin-transformer-integration',
  ],

  // ============================================================================
  // Environment Variables
  // ============================================================================
  env: {
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || '',
    NAVCOG_DEBUG: process.env.NAVCOG_DEBUG || 'false',
  },
});
