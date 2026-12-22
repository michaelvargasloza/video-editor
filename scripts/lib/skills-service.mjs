import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

export const MIN_NODE_VERSION = { major: 22, minor: 19 };

export const SYSTEM_TOOL_CHECKS = [
  { key: 'git', label: 'Git', command: 'git', args: ['--version'], isRequired: true },
  { key: 'ffmpeg', label: 'FFmpeg', command: 'ffmpeg', args: ['-version'], isRequired: true },
  { key: 'ffprobe', label: 'FFprobe', command: 'ffprobe', args: ['-version'], isRequired: true },
  { key: 'ytdlp', label: 'yt-dlp', command: 'yt-dlp', args: ['--version'], isRequired: false },
];

export function checkCommand(command, cmdArgs = ['--version']) {
  const result = spawnSync(command, cmdArgs, {
    encoding: 'utf8',
    windowsHide: true,
  });

  if (result.error || result.status !== 0) {
    return { isAvailable: false, version: null };
  }

  const rawOutput = (result.stdout || result.stderr || '').trim();
  const firstLine = rawOutput.split(/\r?\n/)[0] || '';
  return { isAvailable: true, version: firstLine };
}

export function checkNodeVersion(
  nodeVersionString = process.versions.node,
  minVersion = MIN_NODE_VERSION,
) {
  const parts = String(nodeVersionString).replace(/^v/, '').split('.').map(Number);
  const major = Number.isFinite(parts[0]) ? parts[0] : 0;
  const minor = Number.isFinite(parts[1]) ? parts[1] : 0;
  const isSupported =
    major > minVersion.major || (major === minVersion.major && minor >= minVersion.minor);

  return {
    isSupported,
    version: `v${String(nodeVersionString).replace(/^v/, '')}`,
  };
}

export function loadSkillsManifest(manifestPath) {
  if (!existsSync(manifestPath)) {
    throw new Error(`Manifest file not found: ${manifestPath}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    throw new Error(`Invalid JSON in manifest ${manifestPath}: ${error.message}`);
  }

  if (!parsed || !Array.isArray(parsed.skills)) {
    throw new Error(`Invalid manifest structure in ${manifestPath}: "skills" array is required.`);
  }

  for (const skill of parsed.skills) {
    const hasRequiredFields =
      skill &&
      typeof skill.name === 'string' &&
      typeof skill.repo === 'string' &&
      typeof skill.targetDir === 'string' &&
      typeof skill.verifyPath === 'string';

    if (!hasRequiredFields) {
      throw new Error(`Invalid skill entry in ${manifestPath}: name, repo, targetDir, and verifyPath are required.`);
    }
  }

  return parsed;
}

export function isSkillInstalled(rootDir, skill) {
  const verifyFullPath = resolve(rootDir, skill.verifyPath);
  return existsSync(verifyFullPath);
}

export function checkSystemTools(runner = checkCommand) {
  return SYSTEM_TOOL_CHECKS.map((tool) => ({
    ...tool,
    ...runner(tool.command, tool.args),
  }));
}

export function installSkill(rootDir, skill, spawnFn = spawnSync) {
  const targetFullPath = resolve(rootDir, skill.targetDir);
  mkdirSync(dirname(targetFullPath), { recursive: true });

  if (existsSync(targetFullPath)) {
    const entries = readdirSync(targetFullPath);
    if (entries.length > 0) {
      return {
        isInstalled: false,
        status: 'non_empty_target',
        message: `Target directory "${skill.targetDir}" already exists and is not empty, but "${skill.verifyPath}" is missing.`,
      };
    }
  }

  const result = spawnFn('git', ['clone', '--depth', '1', skill.repo, targetFullPath], {
    stdio: 'inherit',
    windowsHide: true,
  });

  if (result.error || result.status !== 0) {
    return {
      isInstalled: false,
      status: 'clone_failed',
      message: `Failed to clone skill "${skill.name}" from ${skill.repo}.`,
    };
  }

  const installedAfterClone = isSkillInstalled(rootDir, skill);
  return {
    isInstalled: installedAfterClone,
    status: installedAfterClone ? 'installed' : 'verify_failed',
    message: installedAfterClone
      ? `Installed skill "${skill.name}" into ${skill.targetDir}.`
      : `Cloned "${skill.name}" but "${skill.verifyPath}" was not found.`,
  };
}

export function evaluateSkills(rootDir, skills, options = {}) {
  const { shouldInstall = false, isGitAvailable = true, installer = installSkill } = options;
  const results = [];

  for (const skill of skills) {
    let installed = isSkillInstalled(rootDir, skill);
    let installMessage = null;

    if (!installed && shouldInstall) {
      if (!isGitAvailable) {
        installMessage = 'Cannot download skill because Git is not available.';
      } else {
        const outcome = installer(rootDir, skill);
        installed = outcome.isInstalled;
        installMessage = outcome.message;
      }
    }

    results.push({
      skill,
      isInstalled: installed,
      installMessage,
    });
  }

  return results;
}
