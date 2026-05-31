#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const rootDir = process.cwd();
const iosDir = path.join(rootDir, 'ios');
const dryRun = process.argv.includes('--dry-run');

function run(command, args, options = {}) {
  console.log(`> ${[command, ...args].join(' ')}`);
  if (dryRun) return;

  const result = spawnSync(command, args, {
    cwd: options.cwd ?? rootDir,
    stdio: 'inherit',
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run('node', ['scripts/increment-ios-build.js']);
run('npx', ['expo', 'prebuild', '--platform', 'ios']);
run('pod', ['install'], { cwd: iosDir });

if (dryRun) {
  console.log('> open ios/<generated workspace>.xcworkspace');
  process.exit(0);
}

const workspace = fs
  .readdirSync(iosDir)
  .find(entry => entry.endsWith('.xcworkspace') && entry !== 'Pods.xcworkspace');

if (!workspace) {
  throw new Error('Could not find the generated iOS workspace');
}

run('open', [path.join(iosDir, workspace)]);
