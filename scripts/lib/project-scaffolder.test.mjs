import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  buildProjectConfig,
  buildTokensCss,
  createProjectScaffold,
  isValidProjectSlug,
  toTitleCase,
} from './project-scaffolder.mjs';

describe('project-scaffolder', () => {
  let tempRoot;

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'video-editor-scaffold-test-'));
  });

  afterEach(() => {
    rmSync(tempRoot, { recursive: true, force: true });
  });

  describe('isValidProjectSlug', () => {
    it('should accept lowercase English kebab-case slugs', () => {
      // Arrange
      const validSlugs = ['acme', 'documentary-lab', 'brand-2026-studio'];

      // Act & Assert
      for (const slug of validSlugs) {
        assert.equal(isValidProjectSlug(slug), true);
      }
    });

    it('should reject uppercase, spaces, underscores, and leading hyphens', () => {
      // Arrange
      const invalidSlugs = ['', 'AcmeBrand', 'my project', 'my_project', '-leading', 'trailing-'];

      // Act & Assert
      for (const slug of invalidSlugs) {
        assert.equal(isValidProjectSlug(slug), false);
      }
    });
  });

  describe('toTitleCase and buildProjectConfig', () => {
    it('should format a kebab-case slug into Title Case', () => {
      // Arrange
      const slug = 'documentary-lab';

      // Act
      const title = toTitleCase(slug);

      // Assert
      assert.equal(title, 'Documentary Lab');
    });

    it('should generate default 1080p 30fps project configuration', () => {
      // Arrange & Act
      const config = buildProjectConfig('acme-studio', 'Acme Studio');

      // Assert
      assert.equal(config.slug, 'acme-studio');
      assert.equal(config.name, 'Acme Studio');
      assert.equal(config.defaults.width, 1920);
      assert.equal(config.defaults.height, 1080);
      assert.equal(config.defaults.fps, 30);
    });
  });

  describe('buildTokensCss', () => {
    it('should define HEX 60-30-10 tokens, semantic colors, and at most two font families', () => {
      // Arrange & Act
      const css = buildTokensCss('Acme Studio');
      const fontDeclarations = css.match(/--brand-font-/g) || [];

      // Assert
      assert.equal(css.includes('rgba('), false);
      assert.equal(css.includes('--brand-border: #334155;'), true);
      assert.equal(css.includes('--brand-success: #22c55e;'), true);
      assert.equal(css.includes('--brand-warning: #f59e0b;'), true);
      assert.equal(css.includes('--brand-danger: #ef4444;'), true);
      assert.equal(css.includes('--brand-info: #38bdf8;'), true);
      assert.equal(fontDeclarations.length, 2);
    });
  });

  describe('createProjectScaffold', () => {
    it('should create all isolated brand, references, shared-assets, and videos folders', () => {
      // Arrange
      const slug = 'documentary-lab';

      // Act
      const result = createProjectScaffold(tempRoot, slug);
      const configPath = join(result.projectDir, 'project.config.json');
      const tokensPath = join(result.projectDir, 'brand/styles/tokens.css');
      const themePath = join(result.projectDir, 'brand/styles/theme.css');
      const refsPath = join(result.projectDir, 'references/README.md');

      // Assert
      assert.equal(result.slug, slug);
      assert.equal(result.projectName, 'Documentary Lab');
      assert.equal(existsSync(configPath), true);
      assert.equal(existsSync(tokensPath), true);
      assert.equal(existsSync(themePath), true);
      assert.equal(existsSync(refsPath), true);
      assert.equal(existsSync(join(result.projectDir, 'brand/logos/.gitkeep')), true);
      assert.equal(existsSync(join(result.projectDir, 'videos/.gitkeep')), true);

      const parsedConfig = JSON.parse(readFileSync(configPath, 'utf8'));
      assert.equal(parsedConfig.slug, slug);
    });

    it('should throw when attempting to overwrite an existing project', () => {
      // Arrange
      createProjectScaffold(tempRoot, 'existing-brand');

      // Act & Assert
      assert.throws(() => createProjectScaffold(tempRoot, 'existing-brand'), /Project already exists/);
    });

    it('should throw when project slug does not follow kebab-case', () => {
      // Arrange & Act & Assert
      assert.throws(() => createProjectScaffold(tempRoot, 'Invalid_Slug'), /Invalid project slug/);
    });
  });
});
