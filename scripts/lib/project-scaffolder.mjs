import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const PROJECT_ID_PREFIX = 'proy_';
export const PROJECT_ID_PAD_LENGTH = 4;
export const PROJECT_ID_REGEX = /^proy_(\d{4,})$/;

export const DEFAULT_FPS = 30;

export const RESOLUTION_PRESETS = {
  '16:9': {
    width: 1920,
    height: 1080,
    aspectRatio: '16:9',
    description: '16:9 horizontal — 1920x1080 (YouTube, web, presentaciones)',
  },
  '9:16': {
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    description: '9:16 vertical — 1080x1920 (TikTok, Instagram Reels, YouTube Shorts)',
  },
  '1:1': {
    width: 1080,
    height: 1080,
    aspectRatio: '1:1',
    description: '1:1 cuadrado — 1080x1080 (Feed de Instagram, LinkedIn)',
  },
  '4:5': {
    width: 1080,
    height: 1350,
    aspectRatio: '4:5',
    description: '4:5 vertical — 1080x1350 (Posts de Instagram, Facebook)',
  },
  '4k': {
    width: 3840,
    height: 2160,
    aspectRatio: '16:9',
    description: '4K horizontal — 3840x2160 (YouTube 4K, pantalla grande)',
  },
};

export const DEFAULT_VIDEO_CONFIG = {
  width: RESOLUTION_PRESETS['16:9'].width,
  height: RESOLUTION_PRESETS['16:9'].height,
  fps: DEFAULT_FPS,
  aspectRatio: RESOLUTION_PRESETS['16:9'].aspectRatio,
};

function computeGcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

export function resolveVideoConfig(resolution = '16:9', fps = DEFAULT_FPS) {
  const parsedFps = Number(fps);
  if (!Number.isSafeInteger(parsedFps) || parsedFps < 1 || parsedFps > 240) {
    throw new Error('Invalid FPS value. Provide an integer between 1 and 240.');
  }

  const normalized = typeof resolution === 'string' ? resolution.trim().toLowerCase() : '16:9';
  if (!normalized) {
    return { ...DEFAULT_VIDEO_CONFIG, fps: parsedFps };
  }

  if (Object.hasOwn(RESOLUTION_PRESETS, normalized)) {
    const preset = RESOLUTION_PRESETS[normalized];
    return {
      width: preset.width,
      height: preset.height,
      fps: parsedFps,
      aspectRatio: preset.aspectRatio,
    };
  }

  const customMatch = /^(\d{2,5})x(\d{2,5})$/.exec(normalized);
  if (customMatch) {
    const width = Number.parseInt(customMatch[1], 10);
    const height = Number.parseInt(customMatch[2], 10);
    if (width >= 100 && height >= 100) {
      const divisor = computeGcd(width, height);
      return {
        width,
        height,
        fps: parsedFps,
        aspectRatio: `${width / divisor}:${height / divisor}`,
      };
    }
  }

  const supportedKeys = Object.keys(RESOLUTION_PRESETS).join(', ');
  throw new Error(
    `Invalid resolution "${resolution}". Use one of [${supportedKeys}] or custom "<width>x<height>" (e.g. "1080x1920").`,
  );
}

export const PROJECT_DIRECTORIES = [
  'brand/logos',
  'brand/fonts',
  'brand/styles',
  'memory',
  'references',
  'shared-assets',
  'videos',
];

export const GITKEEP_DIRECTORIES = [
  'brand/logos',
  'brand/fonts',
  'shared-assets',
  'videos',
];

export const PROJECT_DEFAULT_FILES = [
  'project.config.json',
  'brand/styles/tokens.css',
  'brand/styles/theme.css',
  'memory/SPEC.md',
  'memory/CHANGELOG.md',
  'memory/LEARNINGS.md',
  'references/README.md',
  ...GITKEEP_DIRECTORIES.map((dir) => `${dir}/.gitkeep`),
];

export function parseProjectSequence(projectId) {
  if (typeof projectId !== 'string') {
    return null;
  }

  const match = PROJECT_ID_REGEX.exec(projectId.trim());
  if (!match) {
    return null;
  }

  const sequence = Number.parseInt(match[1], 10);
  return Number.isSafeInteger(sequence) && sequence >= 1 ? sequence : null;
}

export function isValidProjectId(projectId) {
  return parseProjectSequence(projectId) !== null;
}

export function formatProjectId(sequenceNumber) {
  if (!Number.isSafeInteger(sequenceNumber) || sequenceNumber < 1) {
    throw new Error('Project sequence number must be a positive integer.');
  }

  return `${PROJECT_ID_PREFIX}${String(sequenceNumber).padStart(PROJECT_ID_PAD_LENGTH, '0')}`;
}

export function listProjectIds(rootDir) {
  const projectsDir = resolve(rootDir, 'projects');
  if (!existsSync(projectsDir)) {
    return [];
  }

  return readdirSync(projectsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && isValidProjectId(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => parseProjectSequence(a) - parseProjectSequence(b));
}

export function getNextProjectId(rootDir) {
  const existingIds = listProjectIds(rootDir);
  if (existingIds.length === 0) {
    return formatProjectId(1);
  }

  const highestSequence = parseProjectSequence(existingIds[existingIds.length - 1]);
  return formatProjectId(highestSequence + 1);
}

export function toDefaultProjectName(projectId) {
  const sequence = parseProjectSequence(projectId);
  if (sequence === null) {
    return projectId;
  }

  return `Project ${String(sequence).padStart(PROJECT_ID_PAD_LENGTH, '0')}`;
}

export function buildProjectConfig(projectId, projectName, videoConfig = DEFAULT_VIDEO_CONFIG) {
  return {
    id: projectId,
    name: projectName,
    defaults: { ...videoConfig },
    brand: {
      logosDir: 'brand/logos',
      fontsDir: 'brand/fonts',
      tokensFile: 'brand/styles/tokens.css',
      themeFile: 'brand/styles/theme.css',
    },
  };
}

export function buildTokensCss(projectName) {
  return `/* Brand design tokens for ${projectName} (60-30-10 HEX system, max 2 font families) */
:root {
  /* 60% Dominant canvas */
  --brand-bg: #0b0f19;

  /* 30% Structural surfaces, text and dividers */
  --brand-surface: #1e293b;
  --brand-ink: #f8fafc;
  --brand-ink-muted: #cbd5e1;
  --brand-border: #334155;

  /* 10% Brand accent */
  --brand-primary: #3b82f6;
  --brand-accent: #f5b856;

  /* Semantic status colors (HEX) */
  --brand-success: #22c55e;
  --brand-warning: #f59e0b;
  --brand-danger: #ef4444;
  --brand-info: #38bdf8;

  /* Typography (maximum 2 font families by default) */
  --brand-font-display: "Playfair Display", Georgia, serif;
  --brand-font-sans: "Inter", sans-serif;
}
`;
}

export function buildThemeCss() {
  return `@import "./tokens.css";

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  background: var(--brand-bg);
  color: var(--brand-ink);
  font-family: var(--brand-font-sans);
  overflow: hidden;
}
`;
}

export function buildProjectSpecMd(projectId, projectName, videoConfig) {
  return `# Project Specification - ${projectName} (${projectId})

> Living specification isolated to **${projectId}**. Do not copy rules or assets from other projects unless explicitly confirmed by the user.

## Project Summary

- **Project ID:** \`${projectId}\`
- **Name:** ${projectName}
- **Default Resolution:** \`${videoConfig.width}x${videoConfig.height}\` (\`${videoConfig.aspectRatio}\`) @ \`${videoConfig.fps} fps\`
- **Target Audience / Platform:** _TBD_
- **On-Screen Language:** _TBD_

## Visual & Editorial Guidelines

- **Color Palette / Brand Tokens:** See \`brand/styles/tokens.css\`
- **Typography:** See \`brand/fonts/\` and \`brand/styles/tokens.css\`
- **Tone & Pacing:** _TBD_
- **Approved References:** See \`references/\`

## Cross-Project Reuse Authorizations

- _None yet. Every project remains strictly isolated until the user explicitly confirms reusing an external asset._
`;
}

export function buildProjectChangelogMd(projectId, projectName) {
  return `# Project Changelog - ${projectName} (${projectId})

Chronological log of every meaningful change, revision, and decision made inside **${projectId}**.

## Entries

- **Initial setup:** Created isolated project scaffold \`projects/${projectId}/\` with default directories and memory files.
`;
}

export function buildProjectLearningsMd(projectId, projectName) {
  return `# Project Learnings & Observations - ${projectName} (${projectId})

Persistent memory of user feedback, observations, pitfalls avoided, and production improvements specific to **${projectId}**.

## User Preferences & Style Observations

- _Record recurring style, pacing, subtitle, audio, and framing preferences here._

## Improvements & Lessons Learned

- _Record adjustments, fixes, and decisions made during reviews so future videos in this project never repeat past issues._
`;
}

export function buildReferencesReadme(projectName) {
  return `# References - ${projectName}

Place style references, storyboards, URLs, and downloaded reference clips for **${projectName}** here.

> The entire project folder under \`projects/\` is ignored by Git (\`.gitignore\`), so nothing inside it is uploaded to GitHub.
`;
}

export function createProjectScaffold(rootDir, options = {}) {
  const normalizedOptions =
    typeof options === 'string' ? { projectId: options } : options || {};

  const requestedId =
    typeof normalizedOptions.projectId === 'string'
      ? normalizedOptions.projectId.trim()
      : '';

  const projectId = requestedId || getNextProjectId(rootDir);

  if (!isValidProjectId(projectId)) {
    throw new Error(
      'Invalid project ID. Use correlative format "proy_XXXX" (e.g. "proy_0001", "proy_0090").',
    );
  }

  const projectDir = resolve(rootDir, 'projects', projectId);
  if (existsSync(projectDir)) {
    throw new Error(`Project already exists: projects/${projectId}`);
  }

  const customName =
    typeof normalizedOptions.name === 'string' ? normalizedOptions.name.trim() : '';
  const projectName = customName || toDefaultProjectName(projectId);
  const videoConfig = resolveVideoConfig(
    normalizedOptions.resolution,
    normalizedOptions.fps ?? DEFAULT_FPS,
  );

  for (const relativeDir of PROJECT_DIRECTORIES) {
    mkdirSync(resolve(projectDir, relativeDir), { recursive: true });
  }

  const config = buildProjectConfig(projectId, projectName, videoConfig);
  writeFileSync(
    resolve(projectDir, 'project.config.json'),
    `${JSON.stringify(config, null, 2)}\n`,
    'utf8',
  );
  writeFileSync(resolve(projectDir, 'brand/styles/tokens.css'), buildTokensCss(projectName), 'utf8');
  writeFileSync(resolve(projectDir, 'brand/styles/theme.css'), buildThemeCss(), 'utf8');
  writeFileSync(
    resolve(projectDir, 'memory/SPEC.md'),
    buildProjectSpecMd(projectId, projectName, videoConfig),
    'utf8',
  );
  writeFileSync(
    resolve(projectDir, 'memory/CHANGELOG.md'),
    buildProjectChangelogMd(projectId, projectName),
    'utf8',
  );
  writeFileSync(
    resolve(projectDir, 'memory/LEARNINGS.md'),
    buildProjectLearningsMd(projectId, projectName),
    'utf8',
  );
  writeFileSync(resolve(projectDir, 'references/README.md'), buildReferencesReadme(projectName), 'utf8');

  for (const keepDir of GITKEEP_DIRECTORIES) {
    writeFileSync(resolve(projectDir, keepDir, '.gitkeep'), '', 'utf8');
  }

  return {
    projectId,
    projectName,
    projectDir,
    defaults: videoConfig,
    directories: [...PROJECT_DIRECTORIES],
    files: [...PROJECT_DEFAULT_FILES],
  };
}
