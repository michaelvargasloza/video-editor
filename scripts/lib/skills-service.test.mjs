import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  checkNodeVersion,
  evaluateSkills,
  installSkill,
  isSkillInstalled,
  loadSkillsManifest,
} from './skills-service.mjs';

describe('skills-service', () => {
  let tempRoot;

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'video-editor-skills-test-'));
  });

  afterEach(() => {
    rmSync(tempRoot, { recursive: true, force: true });
  });

  describe('checkNodeVersion', () => {
    it('should return supported when version exceeds minimum major and minor', () => {
      // Arrange
      const version = '24.11.1';

      // Act
      const result = checkNodeVersion(version, { major: 22, minor: 19 });

      // Assert
      assert.equal(result.isSupported, true);
      assert.equal(result.version, 'v24.11.1');
    });

    it('should return supported when version matches exact minimum', () => {
      // Arrange
      const version = '22.19.0';

      // Act
      const result = checkNodeVersion(version, { major: 22, minor: 19 });

      // Assert
      assert.equal(result.isSupported, true);
    });

    it('should return unsupported when minor version is below threshold', () => {
      // Arrange
      const version = '22.18.9';

      // Act
      const result = checkNodeVersion(version, { major: 22, minor: 19 });

      // Assert
      assert.equal(result.isSupported, false);
    });
  });

  describe('loadSkillsManifest', () => {
    it('should parse a valid skills manifest file', () => {
      // Arrange
      const manifestPath = join(tempRoot, 'skills.manifest.json');
      const payload = {
        skills: [
          {
            name: 'sample-skill',
            repo: 'https://example.com/sample.git',
            targetDir: 'skills/sample',
            verifyPath: 'skills/sample/SKILL.md',
            required: true,
          },
        ],
      };
      writeFileSync(manifestPath, JSON.stringify(payload), 'utf8');

      // Act
      const manifest = loadSkillsManifest(manifestPath);

      // Assert
      assert.equal(manifest.skills.length, 1);
      assert.equal(manifest.skills[0].name, 'sample-skill');
    });

    it('should throw a clear error when manifest file does not exist', () => {
      // Arrange
      const missingPath = join(tempRoot, 'missing.json');

      // Act & Assert
      assert.throws(() => loadSkillsManifest(missingPath), /Manifest file not found/);
    });

    it('should throw a clear error when manifest contains malformed JSON', () => {
      // Arrange
      const brokenPath = join(tempRoot, 'broken.json');
      writeFileSync(brokenPath, '{ invalid json', 'utf8');

      // Act & Assert
      assert.throws(() => loadSkillsManifest(brokenPath), /Invalid JSON in manifest/);
    });

    it('should throw a clear error when manifest is missing the skills array', () => {
      // Arrange
      const invalidPath = join(tempRoot, 'invalid-shape.json');
      writeFileSync(invalidPath, JSON.stringify({ entries: [] }), 'utf8');

      // Act & Assert
      assert.throws(() => loadSkillsManifest(invalidPath), /"skills" array is required/);
    });
  });

  describe('isSkillInstalled and evaluateSkills', () => {
    it('should detect installed skill when verifyPath exists', () => {
      // Arrange
      const skill = {
        name: 'demo',
        repo: 'https://example.com/demo.git',
        targetDir: 'skills/demo',
        verifyPath: 'skills/demo/SKILL.md',
        required: true,
      };
      mkdirSync(join(tempRoot, 'skills/demo'), { recursive: true });
      writeFileSync(join(tempRoot, 'skills/demo/SKILL.md'), '# Demo', 'utf8');

      // Act
      const installed = isSkillInstalled(tempRoot, skill);

      // Assert
      assert.equal(installed, true);
    });

    it('should report missing skill without installing when shouldInstall is false', () => {
      // Arrange
      const skill = {
        name: 'missing-skill',
        repo: 'https://example.com/missing.git',
        targetDir: 'skills/missing',
        verifyPath: 'skills/missing/SKILL.md',
        required: true,
      };

      // Act
      const results = evaluateSkills(tempRoot, [skill], { shouldInstall: false });

      // Assert
      assert.equal(results.length, 1);
      assert.equal(results[0].isInstalled, false);
      assert.equal(results[0].installMessage, null);
    });

    it('should block cloning when target directory is non-empty and verifyPath is absent', () => {
      // Arrange
      const skill = {
        name: 'broken-skill',
        repo: 'https://example.com/broken.git',
        targetDir: 'skills/broken',
        verifyPath: 'skills/broken/SKILL.md',
        required: true,
      };
      mkdirSync(join(tempRoot, 'skills/broken'), { recursive: true });
      writeFileSync(join(tempRoot, 'skills/broken/stray.txt'), 'placeholder', 'utf8');

      // Act
      const outcome = installSkill(tempRoot, skill, () => {
        throw new Error('spawnFn should not be called');
      });

      // Assert
      assert.equal(outcome.isInstalled, false);
      assert.equal(outcome.status, 'non_empty_target');
    });
  });
});
