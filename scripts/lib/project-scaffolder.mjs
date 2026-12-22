import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const DEFAULT_VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
  aspectRatio: '16:9',
};

export const PROJECT_DIRECTORIES = [
  'brand/logos',
  'brand/fonts',
  'brand/styles',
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

export function isValidProjectSlug(slug) {
  return typeof slug === 'string' && SLUG_REGEX.test(slug.trim());
}

export function toTitleCase(slug) {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function buildProjectConfig(slug, projectName) {
  return {
    slug,
    name: projectName,
    defaults: { ...DEFAULT_VIDEO_CONFIG },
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

export function buildReferencesReadme(projectName) {
  return `# References - ${projectName}

Place style references, storyboards, URLs, and downloaded reference clips for **${projectName}** here.

> Heavy video/audio binaries (\`*.mp4\`, \`*.mov\`, \`*.mkv\`, \`*.webm\`, \`*.wav\`) inside \`references/\` are ignored by Git automatically.
`;
}

export function createProjectScaffold(rootDir, rawSlug) {
  const slug = typeof rawSlug === 'string' ? rawSlug.trim() : '';

  if (!isValidProjectSlug(slug)) {
    throw new Error(
      'Invalid project slug. Use lowercase English kebab-case (a-z, 0-9, hyphens), e.g. "documentary-lab".',
    );
  }

  const projectDir = resolve(rootDir, 'projects', slug);
  if (existsSync(projectDir)) {
    throw new Error(`Project already exists: projects/${slug}`);
  }

  const projectName = toTitleCase(slug);

  for (const relativeDir of PROJECT_DIRECTORIES) {
    mkdirSync(resolve(projectDir, relativeDir), { recursive: true });
  }

  const config = buildProjectConfig(slug, projectName);
  writeFileSync(
    resolve(projectDir, 'project.config.json'),
    `${JSON.stringify(config, null, 2)}\n`,
    'utf8',
  );
  writeFileSync(resolve(projectDir, 'brand/styles/tokens.css'), buildTokensCss(projectName), 'utf8');
  writeFileSync(resolve(projectDir, 'brand/styles/theme.css'), buildThemeCss(), 'utf8');
  writeFileSync(resolve(projectDir, 'references/README.md'), buildReferencesReadme(projectName), 'utf8');

  for (const keepDir of GITKEEP_DIRECTORIES) {
    writeFileSync(resolve(projectDir, keepDir, '.gitkeep'), '', 'utf8');
  }

  return { slug, projectName, projectDir };
}
