#!/usr/bin/env node

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProjectScaffold } from './lib/project-scaffolder.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = resolve(__dirname, '..');

function printUsage() {
  console.error('Usage: npm run new:project -- <project-slug>');
  console.error('Example: npm run new:project -- documentary-lab');
  console.error('Rule: <project-slug> must be lowercase English kebab-case (a-z, 0-9, hyphens).');
}

function main() {
  const rawSlug = process.argv[2];

  if (!rawSlug) {
    printUsage();
    process.exit(1);
  }

  try {
    const result = createProjectScaffold(ROOT_DIR, rawSlug);
    console.log(`[OK] Created project scaffold at projects/${result.slug}`);
    console.log(
      `[INFO] Next: add logos in projects/${result.slug}/brand/logos and create videos under projects/${result.slug}/videos/<video-slug>`,
    );
  } catch (error) {
    console.error(`[ERROR] ${error.message}`);
    process.exit(1);
  }
}

main();
