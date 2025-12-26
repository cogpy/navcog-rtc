#!/usr/bin/env node

/**
 * NAVCog CLI - Build and manage NAVCog RoleTailoredClient applications
 * 
 * Usage:
 *   navcog-cli init [name]           Initialize a new NAVCog project
 *   navcog-cli build [target]        Build for a specific target
 *   navcog-cli dev                   Start development server
 *   navcog-cli package [target]      Package for distribution
 *   navcog-cli plugin add [name]     Add a plugin
 *   navcog-cli plugin remove [name]  Remove a plugin
 */

const { Command } = require('commander');
const { version } = require('../package.json');

const program = new Command();

program
  .name('navcog-cli')
  .description('NAVCog RoleTailoredClient CLI - Build cognitive AI agents for any platform')
  .version(version);

// ============================================================================
// Init Command
// ============================================================================
program
  .command('init [name]')
  .description('Initialize a new NAVCog project')
  .option('-t, --template <template>', 'Project template', 'default')
  .option('--typescript', 'Use TypeScript', true)
  .option('--git', 'Initialize git repository', true)
  .action(async (name, options) => {
    const { initProject } = require('../dist/cli/init');
    await initProject(name, options);
  });

// ============================================================================
// Build Command
// ============================================================================
program
  .command('build [target]')
  .description('Build for a specific target')
  .option('-c, --config <path>', 'Path to config file', 'navcog.config.ts')
  .option('-m, --mode <mode>', 'Build mode', 'production')
  .option('--sourcemaps', 'Generate source maps', true)
  .option('--minify', 'Minify output', true)
  .action(async (target, options) => {
    const { build } = require('../dist/cli/build');
    await build(target, options);
  });

// ============================================================================
// Dev Command
// ============================================================================
program
  .command('dev')
  .description('Start development server')
  .option('-p, --port <port>', 'Port number', '3000')
  .option('-h, --host <host>', 'Host address', 'localhost')
  .option('--open', 'Open in browser', false)
  .action(async (options) => {
    const { dev } = require('../dist/cli/dev');
    await dev(options);
  });

// ============================================================================
// Package Command
// ============================================================================
program
  .command('package [target]')
  .description('Package for distribution')
  .option('-o, --output <path>', 'Output directory', './release')
  .option('--sign', 'Sign the package', false)
  .option('--notarize', 'Notarize for macOS', false)
  .action(async (target, options) => {
    const { packageApp } = require('../dist/cli/package');
    await packageApp(target, options);
  });

// ============================================================================
// Plugin Commands
// ============================================================================
const pluginCmd = program
  .command('plugin')
  .description('Manage plugins');

pluginCmd
  .command('add <name>')
  .description('Add a plugin')
  .option('--dev', 'Add as dev dependency', false)
  .action(async (name, options) => {
    const { addPlugin } = require('../dist/cli/plugin');
    await addPlugin(name, options);
  });

pluginCmd
  .command('remove <name>')
  .description('Remove a plugin')
  .action(async (name) => {
    const { removePlugin } = require('../dist/cli/plugin');
    await removePlugin(name);
  });

pluginCmd
  .command('list')
  .description('List installed plugins')
  .action(async () => {
    const { listPlugins } = require('../dist/cli/plugin');
    await listPlugins();
  });

// ============================================================================
// Target-Specific Commands
// ============================================================================

// Desktop
program
  .command('desktop')
  .description('Desktop-specific commands')
  .command('run')
  .description('Run desktop app in development')
  .action(async () => {
    const { runDesktop } = require('../dist/cli/desktop');
    await runDesktop();
  });

// Mobile
program
  .command('mobile')
  .description('Mobile-specific commands')
  .command('run <platform>')
  .description('Run mobile app on device/simulator')
  .option('--device', 'Run on physical device', false)
  .action(async (platform, options) => {
    const { runMobile } = require('../dist/cli/mobile');
    await runMobile(platform, options);
  });

// Edge
program
  .command('edge')
  .description('Edge-specific commands')
  .command('deploy')
  .description('Deploy to edge runtime')
  .option('-e, --env <env>', 'Environment', 'production')
  .action(async (options) => {
    const { deployEdge } = require('../dist/cli/edge');
    await deployEdge(options);
  });

program.parse();
