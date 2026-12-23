#!/usr/bin/env node

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MIN_NODE_VERSION,
  checkNodeVersion,
  checkParakeetModel,
  checkSystemTools,
  evaluateSkills,
  installParakeetModel,
  loadSkillsManifest,
} from './lib/skills-service.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = resolve(__dirname, '..');
const MANIFEST_PATH = resolve(ROOT_DIR, 'skills.manifest.json');

const ANSI_COLORS = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  dim: '\x1b[2m',
};

const paint = (color, text) => `${ANSI_COLORS[color]}${text}${ANSI_COLORS.reset}`;

function printSystemReport(nodeStatus, toolResults) {
  console.log(paint('bold', '1) System tools:'));
  const minLabel = `${MIN_NODE_VERSION.major}.${MIN_NODE_VERSION.minor}`;
  console.log(
    nodeStatus.isSupported
      ? paint('green', `  [OK] Node.js ${nodeStatus.version} (requires >= ${minLabel})`)
      : paint('red', `  [ERROR] Node.js ${nodeStatus.version} (requires >= ${minLabel})`),
  );

  for (const tool of toolResults) {
    if (tool.isAvailable) {
      const tag = tool.isRequired ? '' : ' [optional]';
      console.log(paint('green', `  [OK] ${tool.label} (${tool.version})${tag}`));
      continue;
    }

    if (tool.key === 'git') {
      console.log(paint('red', '  [ERROR] Git not found (required to download skills)'));
    } else if (tool.key === 'ffmpeg') {
      console.log(
        paint('yellow', '  [WARN] FFmpeg not found (required for MP4 rendering; install: winget install Gyan.FFmpeg)'),
      );
    } else if (tool.key === 'ffprobe') {
      console.log(paint('yellow', '  [WARN] FFprobe not found (included with FFmpeg)'));
    } else {
      console.log(paint('dim', `  [INFO] ${tool.label} not installed [optional]`));
    }
  }
}

function printSkillsReport(skillResults) {
  console.log('');
  console.log(paint('bold', '2) Project skills (skills.manifest.json):'));

  for (const entry of skillResults) {
    const { skill, isInstalled, installMessage } = entry;
    if (installMessage && !isInstalled) {
      console.log(paint('yellow', `  [WARN] ${installMessage}`));
    }

    if (isInstalled) {
      console.log(paint('green', `  [OK] ${skill.name} - installed at ${skill.targetDir}`));
    } else {
      const requirementTag = skill.required ? 'REQUIRED' : 'optional';
      console.log(paint('red', `  [MISSING] ${skill.name} (${requirementTag}) - not found at ${skill.targetDir}`));
    }
  }
}

function printModelsReport(parakeetStatus) {
  console.log('');
  console.log(paint('bold', '3) Local AI models (HyperFrames):'));

  if (parakeetStatus.isInstalled) {
    const runnerInfo = parakeetStatus.runner ? ` via ${parakeetStatus.runner}` : '';
    const locationInfo = parakeetStatus.path ? ` at ${parakeetStatus.path}` : '';
    console.log(
      paint('green', `  [OK] parakeet (${parakeetStatus.model}) - installed${runnerInfo}${locationInfo}`),
    );
  } else {
    console.log(
      paint('red', `  [MISSING] parakeet (${parakeetStatus.model}) (REQUIRED for local subtitles) - not installed`),
    );
    if (parakeetStatus.error) {
      console.log(paint('dim', `    Detail: ${parakeetStatus.error}`));
    }
  }
}

function printMissingInstructions(missingRequired, isParakeetMissing) {
  console.log('');
  if (missingRequired.length > 0) {
    console.log(paint('yellow', '[WARN] Required skills are missing because skills/ is excluded from Git (.gitignore).'));
    console.log('Download them directly from their official repositories:');
    console.log('');
    for (const skill of missingRequired) {
      console.log(`  - ${paint('bold', skill.name)}: ${paint('cyan', skill.repo)}`);
      console.log(`    Manual command: git clone --depth 1 ${skill.repo} ${skill.targetDir}`);
    }
    console.log('');
  }

  if (isParakeetMissing) {
    console.log(
      paint('yellow', '[WARN] HyperFrames Parakeet (parakeet-tdt-0.6b-v3) is not installed on this machine.'),
    );
    console.log(`  Install command: ${paint('cyan', 'npx hyperframes models install parakeet')}`);
    console.log('');
  }

  console.log(`Or install all missing skills and models automatically: ${paint('bold', 'npm run setup:skills')}`);
  console.log('');
}

function main() {
  const cliArgs = new Set(process.argv.slice(2));
  const shouldInstall = cliArgs.has('--install');
  const isWarnOnly = cliArgs.has('--warn-only');

  let manifest;
  try {
    manifest = loadSkillsManifest(MANIFEST_PATH);
  } catch (error) {
    console.error(paint('red', `[ERROR] ${error.message}`));
    process.exit(1);
  }

  console.log('');
  console.log(paint('bold', '=== Environment and Skills Check (video-editor) ==='));
  console.log('');

  const nodeStatus = checkNodeVersion();
  const toolResults = checkSystemTools();
  const isGitAvailable = Boolean(toolResults.find((item) => item.key === 'git')?.isAvailable);

  printSystemReport(nodeStatus, toolResults);

  const skillResults = evaluateSkills(ROOT_DIR, manifest.skills, {
    shouldInstall,
    isGitAvailable,
  });
  printSkillsReport(skillResults);

  let parakeetStatus = checkParakeetModel();
  if (!parakeetStatus.isInstalled && shouldInstall) {
    const installResult = installParakeetModel();
    if (installResult.isInstalled) {
      parakeetStatus = checkParakeetModel();
    }
  }
  printModelsReport(parakeetStatus);

  const missingRequired = skillResults
    .filter((entry) => !entry.isInstalled && entry.skill.required)
    .map((entry) => entry.skill);
  const isParakeetMissing = !parakeetStatus.isInstalled;

  if (missingRequired.length > 0 || isParakeetMissing) {
    printMissingInstructions(missingRequired, isParakeetMissing);
    if (!isWarnOnly) {
      process.exit(1);
    }
    return;
  }

  console.log('');
  console.log(paint('green', '[OK] All required skills and local models are ready.'));
  console.log('');
}

main();
