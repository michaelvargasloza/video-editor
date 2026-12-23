import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  buildProjectConfig,
  buildTokensCss,
  createProjectScaffold,
  formatProjectId,
  getNextProjectId,
  isValidProjectId,
  listProjectIds,
  resolveVideoConfig,
  toDefaultProjectName,
} from './project-scaffolder.mjs';

describe('project-scaffolder', () => {
  let tempRoot;

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'video-editor-scaffold-test-'));
  });

  afterEach(() => {
    rmSync(tempRoot, { recursive: true, force: true });
  });

  describe('isValidProjectId', () => {
    it('should accept correlative project IDs with at least 4 digits starting at 0001', () => {
      // Arrange
      const validIds = ['proy_0001', 'proy_0089', 'proy_0090', 'proy_9999', 'proy_10000'];

      // Act & Assert
      for (const projectId of validIds) {
        assert.equal(isValidProjectId(projectId), true);
      }
    });

    it('should reject zero, short digits, uppercase, and non-correlative names', () => {
      // Arrange
      const invalidIds = ['', 'proy_0000', 'proy_1', 'proy_001', 'PROY_0001', 'documentary-lab', 'proy-0001'];

      // Act & Assert
      for (const projectId of invalidIds) {
        assert.equal(isValidProjectId(projectId), false);
      }
    });
  });

  describe('formatProjectId and correlative sequence discovery', () => {
    it('should return proy_0001 when projects directory does not exist or has no project folders', () => {
      // Arrange & Act
      const firstIdWhenMissing = getNextProjectId(tempRoot);
      mkdirSync(join(tempRoot, 'projects'), { recursive: true });
      writeFileSync(join(tempRoot, 'projects', 'README.md'), '# Projects', 'utf8');
      const firstIdWhenEmpty = getNextProjectId(tempRoot);

      // Assert
      assert.equal(firstIdWhenMissing, 'proy_0001');
      assert.equal(firstIdWhenEmpty, 'proy_0001');
    });

    it('should return proy_0090 when proy_0089 exists', () => {
      // Arrange
      mkdirSync(join(tempRoot, 'projects', 'proy_0089'), { recursive: true });

      // Act
      const nextId = getNextProjectId(tempRoot);

      // Assert
      assert.equal(nextId, 'proy_0090');
    });

    it('should list correlative project IDs numerically sorted and ignore unrelated entries', () => {
      // Arrange
      const projectsDir = join(tempRoot, 'projects');
      mkdirSync(join(projectsDir, 'proy_0089'), { recursive: true });
      mkdirSync(join(projectsDir, 'proy_0002'), { recursive: true });
      mkdirSync(join(projectsDir, 'proy_0010'), { recursive: true });
      mkdirSync(join(projectsDir, 'unrelated-folder'), { recursive: true });
      writeFileSync(join(projectsDir, 'README.md'), '# Projects', 'utf8');

      // Act
      const listed = listProjectIds(tempRoot);
      const nextId = getNextProjectId(tempRoot);

      // Assert
      assert.deepEqual(listed, ['proy_0002', 'proy_0010', 'proy_0089']);
      assert.equal(nextId, 'proy_0090');
    });

    it('should reject non-positive sequence numbers in formatProjectId', () => {
      // Arrange & Act & Assert
      assert.throws(() => formatProjectId(0), /positive integer/);
      assert.throws(() => formatProjectId(-5), /positive integer/);
    });
  });

  describe('toDefaultProjectName and buildProjectConfig', () => {
    it('should format a correlative ID into a default English display name', () => {
      // Arrange & Act & Assert
      assert.equal(toDefaultProjectName('proy_0001'), 'Project 0001');
      assert.equal(toDefaultProjectName('proy_0090'), 'Project 0090');
    });

    it('should generate default 1080p 30fps project configuration', () => {
      // Arrange & Act
      const config = buildProjectConfig('proy_0001', 'Acme Studio');

      // Assert
      assert.equal(config.id, 'proy_0001');
      assert.equal(config.name, 'Acme Studio');
      assert.equal(config.defaults.width, 1920);
      assert.equal(config.defaults.height, 1080);
      assert.equal(config.defaults.fps, 30);
    });
  });

  describe('resolveVideoConfig', () => {
    it('should resolve vertical 9:16 preset for TikTok/Reels/Shorts', () => {
      // Arrange & Act
      const config = resolveVideoConfig('9:16');

      // Assert
      assert.deepEqual(config, {
        width: 1080,
        height: 1920,
        fps: 30,
        aspectRatio: '9:16',
      });
    });

    it('should resolve custom WxH dimensions and compute reduced aspect ratio', () => {
      // Arrange & Act
      const config = resolveVideoConfig('1280x720', 60);

      // Assert
      assert.deepEqual(config, {
        width: 1280,
        height: 720,
        fps: 60,
        aspectRatio: '16:9',
      });
    });

    it('should reject invalid resolution values or out-of-range FPS', () => {
      // Arrange & Act & Assert
      assert.throws(() => resolveVideoConfig('ultra-wide'), /Invalid resolution/);
      assert.throws(() => resolveVideoConfig('16:9', 0), /Invalid FPS/);
    });
  });

  describe('buildTokensCss', () => {
    it('should define HEX 60-30-10 tokens, semantic colors, and at most two font families', () => {
      // Arrange & Act
      const css = buildTokensCss('Project 0001');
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
    it('should auto-assign correlative IDs sequentially and persist selected resolution in config', () => {
      // Arrange & Act
      const first = createProjectScaffold(tempRoot, { resolution: '9:16' });
      const second = createProjectScaffold(tempRoot, { name: 'Documentary Lab', resolution: '16:9' });

      const configPath = join(first.projectDir, 'project.config.json');
      const tokensPath = join(first.projectDir, 'brand/styles/tokens.css');
      const themePath = join(first.projectDir, 'brand/styles/theme.css');
      const specPath = join(first.projectDir, 'memory/SPEC.md');
      const changelogPath = join(first.projectDir, 'memory/CHANGELOG.md');
      const learningsPath = join(first.projectDir, 'memory/LEARNINGS.md');
      const refsPath = join(first.projectDir, 'references/README.md');

      // Assert
      assert.equal(first.projectId, 'proy_0001');
      assert.equal(first.projectName, 'Project 0001');
      assert.equal(second.projectId, 'proy_0002');
      assert.equal(second.projectName, 'Documentary Lab');

      assert.equal(existsSync(configPath), true);
      assert.equal(existsSync(tokensPath), true);
      assert.equal(existsSync(themePath), true);
      assert.equal(existsSync(specPath), true);
      assert.equal(existsSync(changelogPath), true);
      assert.equal(existsSync(learningsPath), true);
      assert.equal(existsSync(refsPath), true);
      assert.equal(existsSync(join(first.projectDir, 'brand/logos/.gitkeep')), true);
      assert.equal(existsSync(join(first.projectDir, 'brand/fonts/.gitkeep')), true);
      assert.equal(existsSync(join(first.projectDir, 'shared-assets/.gitkeep')), true);
      assert.equal(existsSync(join(first.projectDir, 'videos/.gitkeep')), true);

      const parsedConfig = JSON.parse(readFileSync(configPath, 'utf8'));
      assert.equal(parsedConfig.id, 'proy_0001');
      assert.equal(parsedConfig.name, 'Project 0001');
      assert.equal(parsedConfig.defaults.width, 1080);
      assert.equal(parsedConfig.defaults.height, 1920);
      assert.equal(parsedConfig.defaults.aspectRatio, '9:16');

      const specContent = readFileSync(specPath, 'utf8');
      assert.equal(specContent.includes('proy_0001'), true);
      assert.equal(specContent.includes('1080x1920'), true);
      assert.equal(readFileSync(changelogPath, 'utf8').includes('proy_0001'), true);
      assert.equal(readFileSync(learningsPath, 'utf8').includes('proy_0001'), true);
    });

    it('should throw when attempting to overwrite an existing project', () => {
      // Arrange
      createProjectScaffold(tempRoot, { projectId: 'proy_0001' });

      // Act & Assert
      assert.throws(
        () => createProjectScaffold(tempRoot, { projectId: 'proy_0001' }),
        /Project already exists/,
      );
    });

    it('should throw when an explicit project ID does not match proy_XXXX', () => {
      // Arrange & Act & Assert
      assert.throws(
        () => createProjectScaffold(tempRoot, { projectId: 'invalid-slug' }),
        /Invalid project ID/,
      );
    });
  });
});
