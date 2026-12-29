import { existsSync, readdirSync, writeFileSync, readFileSync } from 'fs';
import { execFileSync, spawnSync } from 'child_process';

const helpers = {
  versions(raw: string) {
    return typeof raw === 'string' ? raw.split('.') : [];
  },

  version(raw: string, flag: boolean, reset = false) {
    if (reset) {
      return 0;
    }

    const parsed = parseInt(raw);
    const value = parsed >= 0 ? parsed : 0;
    return flag ? value + 1 : value;
  },

  getPackageInfo(pathToFile: string) {
    return JSON.parse(readFileSync(pathToFile, 'utf8'));
  },

  // Reads the real folder name: with the wrong capitals macOS opens it, but `git add` skips it.
  findPbxproj(pathToIos: string, name: string) {
    const files = existsSync(pathToIos) ? readdirSync(pathToIos) : [];
    const projects = files.filter((file) => file.endsWith('.xcodeproj'));
    const project = projects.length === 1 ? projects[0] : `${name}.xcodeproj`;
    return `${pathToIos}/${project}/project.pbxproj`;
  },

  getBuildNumberFromGradle(pathToGradle: string) {
    const content = readFileSync(pathToGradle, 'utf8');
    const match = content.match(/(\s*versionCode\s+["']?)(\d+)(["']?\s*)/);
    if (match && match[2]) {
      return parseInt(match[2]);
    }

    return 1;
  },

  getBuildNumberFromPbxproj(pathToPbxproj: string) {
    const content = readFileSync(pathToPbxproj, 'utf8');
    const match = content.match(/(CURRENT_PROJECT_VERSION = )(\d+)/);
    if (match && match[2]) {
      return parseInt(match[2]);
    }

    return 1;
  },

  changeVersionInPackage(pathToFile: string, version: string) {
    let packageContent = readFileSync(pathToFile, 'utf8');
    packageContent = packageContent.replace(/("version":\s*")([\d.]+)(")/g, `$1${version}$3`);
    writeFileSync(pathToFile, packageContent, 'utf8');
  },

  changeVersionAndBuildInPbxproj(pathToFile: string, version: string, build: number) {
    let content = readFileSync(pathToFile, 'utf8');
    content = content.replace(/(MARKETING_VERSION = )([\d.]+)/g, `$1${version}`);
    content = content.replace(/(CURRENT_PROJECT_VERSION = )(\d+)/g, `$1${build}`);
    writeFileSync(pathToFile, content, 'utf8');
  },

  changeVersionAndBuildInGradle(pathToFile: string, version: string, build: number) {
    let content = readFileSync(pathToFile, 'utf8');
    content = content.replace(/(\s*versionName\s+["']?)([\d.]+)(["']?\s*)/g, `$1${version}$3`);
    content = content.replace(/(\s*versionCode\s+["']?)(\d+)(["']?\s*)/g, `$1${build}$3`);
    writeFileSync(pathToFile, content, 'utf8');
  },

  tagName(version: string, build: number) {
    return build > 1 ? `v${version}-${build}` : `v${version}`;
  },

  runCommand(command: string, env: Record<string, string> = {}) {
    const { status } = spawnSync(command, {
      shell: true,
      stdio: 'inherit',
      env: { ...process.env, ...env },
    });
    return status ?? 1;
  },

  stagedFiles() {
    const { stdout } = spawnSync('git', ['diff', '--cached', '--name-only'], { encoding: 'utf8' });
    return (stdout || '').split('\n').filter(Boolean);
  },

  commitVersionIncrease(message: string, pathsToAdd: string[], tag: string | null = null) {
    // No shell here: cmd.exe doesn't treat '...' as quotes.
    const git = (...args: string[]) => execFileSync('git', args, { stdio: 'pipe' });
    git('add', ...pathsToAdd);
    git('commit', '-m', message);
    if (tag) {
      git('tag', '-a', tag, '-m', message);
    }
  },
};

export default helpers;
