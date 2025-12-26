# NAVCog RoleTailoredClient

A fully customizable standalone build target for cognitive AI agents, similar to Electron or Tauri but designed specifically for AI-powered applications.

## Overview

NAVCog RoleTailoredClient provides a unified framework for building cognitive AI agents that can run on any platform:

| Target | Framework | Status |
|--------|-----------|--------|
| Desktop (Windows, macOS, Linux) | Electron/Tauri | ✅ Supported |
| Web (PWA, SPA) | Vite/React | ✅ Supported |
| Mobile (iOS, Android) | Capacitor/React Native | ✅ Supported |
| Server (Node.js, Deno, Bun) | Native | ✅ Supported |
| Edge (Cloudflare, Vercel) | Workers | ✅ Supported |
| Embedded (WASM, WASI) | WebAssembly | ✅ Supported |

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    NAVCog RoleTailoredClient                         │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                     Core Layer                               │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │    │
│  │  │ BaseClient  │  │  NAVCog     │  │   Configuration     │  │    │
│  │  │  Interface  │  │   Client    │  │     System          │  │    │
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘  │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                              │                                       │
│  ┌───────────────────────────▼───────────────────────────────────┐  │
│  │                     Plugin Layer                               │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐    │  │
│  │  │  Cognitive  │  │  AtomSpace  │  │   PLN Reasoner      │    │  │
│  │  │   Kernel    │  │             │  │                     │    │  │
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘    │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                              │                                       │
│  ┌───────────────────────────▼───────────────────────────────────┐  │
│  │                    Platform Layer                              │  │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────────┐   │  │
│  │  │ Desktop │  │   Web   │  │ Mobile  │  │ Server/Edge     │   │  │
│  │  │ Adapter │  │ Adapter │  │ Adapter │  │ Adapter         │   │  │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────────────┘   │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Quick Start

### Installation

```bash
# Create a new NAVCog project
npx @navcog/create-app my-agent

# Or install in an existing project
npm install @navcog/role-tailored-client
```

### Configuration

Create a `navcog.config.ts` file in your project root:

```typescript
import { defineConfig } from '@navcog/role-tailored-client';

export default defineConfig({
  app: {
    name: 'My Agent',
    version: '1.0.0',
    identifier: 'com.mycompany.agent',
    description: 'A cognitive AI agent',
    author: 'Your Name',
    license: 'MIT',
  },
  
  targets: {
    desktop: {
      enabled: true,
      platforms: ['windows', 'macos', 'linux'],
      framework: 'tauri',
      window: {
        title: 'My Agent',
        width: 1200,
        height: 800,
        resizable: true,
        fullscreen: false,
        transparent: false,
        frame: true,
        alwaysOnTop: false,
      },
    },
    web: {
      enabled: true,
      pwa: {
        enabled: true,
        name: 'My Agent',
        shortName: 'Agent',
        display: 'standalone',
        backgroundColor: '#1a1a2e',
        themeColor: '#6366f1',
      },
    },
  },
  
  runtime: {
    model: {
      modelName: 'claude-3-5-sonnet-20240620',
      maxTokens: 8192,
      temperature: 0.7,
    },
    cognitive: {
      streamCount: 3,
      stepCount: 12,
      phaseOffset: 4,
    },
  },
  
  plugins: [
    '@navcog/plugin-cognitive-kernel',
    '@navcog/plugin-atomspace',
    '@navcog/plugin-pln-reasoner',
  ],
});
```

### Building

```bash
# Build for all enabled targets
navcog-cli build

# Build for a specific target
navcog-cli build desktop
navcog-cli build web
navcog-cli build mobile
navcog-cli build server
navcog-cli build edge
navcog-cli build wasm

# Development mode
navcog-cli dev

# Package for distribution
navcog-cli package desktop
```

## Core Concepts

### RoleTailoredClient Interface

The `RoleTailoredClient` interface is the foundation of the framework. It defines:

- **Identity**: Role ID, name, version, metadata
- **Configuration**: Build config, runtime config, model config
- **Lifecycle**: Initialize, start, stop, restart
- **Plugin Management**: Register, unregister, list plugins
- **Processing**: System prompt, preprocessing, postprocessing
- **IPC & Communication**: IPC channels, handlers
- **Events**: Event subscription and emission
- **Customization Hooks**: Prompt builder, response parser, action handler
- **Platform Integration**: Platform APIs, capabilities, permissions

### Cognitive Kernel

The cognitive kernel implements a 12-step cognitive loop with 3 concurrent streams:

```
Stream 1 (Perception)    ──────────────────────────────────────►
                         │    │    │    │    │    │    │    │
Stream 2 (Action)        ────────────────────────────────────────►
                              │    │    │    │    │    │    │
Stream 3 (Simulation)    ──────────────────────────────────────────►
                                   │    │    │    │    │    │
                         0    1    2    3    4    5    6    7    8    9   10   11
                         └────────────────────────────────────────────────────────┘
                                          12-Step Cognitive Loop
```

### Plugin System

Plugins extend the functionality of the RoleTailoredClient:

```typescript
import { RuntimePlugin } from '@navcog/role-tailored-client';

const myPlugin: RuntimePlugin = {
  id: 'my-plugin',
  name: 'My Plugin',
  version: '1.0.0',
  
  lifecycle: {
    async onInit(context) {
      // Initialize plugin
    },
    async onPreProcess(context, input) {
      // Pre-process input
      return input;
    },
    async onPostProcess(context, output) {
      // Post-process output
      return output;
    },
  },
};
```

### Platform Adapters

Platform adapters provide platform-specific APIs:

| API | Desktop | Web | Mobile | Server | Edge |
|-----|---------|-----|--------|--------|------|
| FileSystem | ✅ | ❌ | ✅ | ✅ | ❌ |
| Network | ✅ | ✅ | ✅ | ✅ | ✅ |
| Storage | ✅ | ✅ | ✅ | ✅ | ✅ |
| Clipboard | ✅ | ✅ | ✅ | ❌ | ❌ |
| Notifications | ✅ | ✅ | ✅ | ❌ | ❌ |
| Dialogs | ✅ | ❌ | ✅ | ❌ | ❌ |
| Shell | ✅ | ❌ | ❌ | ✅ | ❌ |
| Window | ✅ | ❌ | ❌ | ❌ | ❌ |
| System | ✅ | ❌ | ✅ | ✅ | ❌ |
| IPC | ✅ | ❌ | ✅ | ❌ | ❌ |

## CLI Commands

### `navcog-cli init [name]`

Initialize a new NAVCog project.

```bash
navcog-cli init my-agent --template default --typescript --git
```

### `navcog-cli build [target]`

Build for a specific target.

```bash
navcog-cli build desktop --mode production --sourcemaps --minify
```

### `navcog-cli dev`

Start development server.

```bash
navcog-cli dev --port 3000 --host localhost --open
```

### `navcog-cli package [target]`

Package for distribution.

```bash
navcog-cli package desktop --output ./release --sign --notarize
```

### `navcog-cli plugin add/remove/list`

Manage plugins.

```bash
navcog-cli plugin add @navcog/plugin-prolog-bridge
navcog-cli plugin remove @navcog/plugin-prolog-bridge
navcog-cli plugin list
```

## Comparison with Electron/Tauri

| Feature | NAVCog | Electron | Tauri |
|---------|--------|----------|-------|
| AI-First Design | ✅ | ❌ | ❌ |
| Cognitive Kernel | ✅ | ❌ | ❌ |
| AtomSpace Integration | ✅ | ❌ | ❌ |
| PLN Reasoning | ✅ | ❌ | ❌ |
| Multi-Platform | ✅ | ✅ | ✅ |
| Desktop Support | ✅ | ✅ | ✅ |
| Web Support | ✅ | ❌ | ❌ |
| Mobile Support | ✅ | ❌ | ✅ |
| Edge Support | ✅ | ❌ | ❌ |
| WASM Support | ✅ | ❌ | ❌ |
| Plugin System | ✅ | ✅ | ✅ |
| Bundle Size | Small | Large | Small |

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

---

**Author:** Manus AI  
**Repository:** [github.com/cogpy/navcog-role-tailored-client](https://github.com/cogpy/navcog-role-tailored-client)
