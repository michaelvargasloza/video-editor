#!/usr/bin/env node

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createProjectScaffold,
  getNextProjectId,
  listProjectIds,
  RESOLUTION_PRESETS,
} from './lib/project-scaffolder.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = resolve(__dirname, '..');

function printUsage() {
  console.log('Usage:');
  console.log('  npm run new:project -- --resolution <preset|WxH> [--name "Client Name"] [--fps 30]');
  console.log('  npm run new:project -- --list                  List existing projects and show the next correlative ID');
  console.log('');
  console.log('Resolution presets:');
  for (const [key, preset] of Object.entries(RESOLUTION_PRESETS)) {
    console.log(`  - ${key.padEnd(5)} -> ${preset.description}`);
  }
  console.log('  - WxH   -> Custom resolution (e.g. 1280x720)');
}

function parseArgs(argv) {
  const parsed = { list: false, help: false, projectId: '', name: '', resolution: '', fps: undefined };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === '--help' || token === '-h') {
      parsed.help = true;
    } else if (token === '--list' || token === '-l') {
      parsed.list = true;
    } else if (token === '--id') {
      parsed.projectId = argv[index + 1] || '';
      index += 1;
    } else if (token === '--name') {
      parsed.name = argv[index + 1] || '';
      index += 1;
    } else if (token === '--resolution' || token === '-r') {
      parsed.resolution = argv[index + 1] || '';
      index += 1;
    } else if (token === '--fps') {
      parsed.fps = Number(argv[index + 1]);
      index += 1;
    } else if (!token.startsWith('-') && !parsed.projectId) {
      parsed.projectId = token;
    } else {
      throw new Error(`Unknown argument: ${token}`);
    }
  }

  return parsed;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));

    if (args.help) {
      printUsage();
      return;
    }

    if (args.list) {
      const existing = listProjectIds(ROOT_DIR);
      const nextId = getNextProjectId(ROOT_DIR);
      console.log(`[INFO] Existing projects (${existing.length}): ${existing.length ? existing.join(', ') : 'none'}`);
      console.log(`[INFO] Next correlative project ID: ${nextId}`);
      return;
    }

    const result = createProjectScaffold(ROOT_DIR, {
      projectId: args.projectId || undefined,
      name: args.name || undefined,
      resolution: args.resolution || undefined,
      fps: args.fps,
    });

    console.log(
      `[OK] Created project scaffold at projects/${result.projectId} (${result.projectName}) — ${result.defaults.width}x${result.defaults.height} (${result.defaults.aspectRatio}) @ ${result.defaults.fps}fps`,
    );
    console.log('[INFO] Created directories:');
    for (const dir of result.directories) {
      console.log(`  - projects/${result.projectId}/${dir}/`);
    }
    console.log('[INFO] Created default files:');
    for (const file of result.files) {
      console.log(`  - projects/${result.projectId}/${file}`);
    }
  } catch (error) {
    console.error(`[ERROR] ${error.message}`);
    process.exit(1);
  }
}

main();
