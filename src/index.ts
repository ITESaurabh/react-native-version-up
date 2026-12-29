import * as yargs from 'yargs';
import * as readline from 'readline';
import helpers from './utils/helpers';
import log from './utils/log';

// Closed after each question, so the post bump command can use the terminal.
const ask = (question: string) =>
  new Promise<string>((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });

const argv = yargs
  .options({
    major: { type: 'boolean', default: false },
    minor: { type: 'boolean', default: false },
    patch: { type: 'boolean', default: false },
    build: { type: 'number' },
    pathToPackage: { type: 'string' },
    pathToGradle: { type: 'string' },
    pathToPbxproj: { type: 'string' },
    m: { type: 'string' },
    message: { type: 'string' },
    postBump: { type: 'string' },
    skipTag: { type: 'boolean', default: false },
  })
  .parseSync();

const pathToRoot: string = process.cwd();
const pathToPackage: string = argv.pathToPackage || `${pathToRoot}/package.json`;
const info = helpers.getPackageInfo(pathToPackage);

const pathToPbxproj: string = argv.pathToPbxproj || `${pathToRoot}/ios/${info.name}.xcodeproj/project.pbxproj`;
const pathToGradle: string = argv.pathToGradle || `${pathToRoot}/android/app/build.gradle`;

// getting next version
const versionCurrent = info.version;
const versions = helpers.versions(versionCurrent);
const major = helpers.version(versions[0], argv.major);
const minor = helpers.version(versions[1], argv.minor, argv.major);
const patch = helpers.version(versions[2], argv.patch, argv.major || argv.minor);
const version = `${major}.${minor}.${patch}`;

// getting next build number
const androidBuildCurrent = helpers.getBuildNumberFromGradle(pathToGradle);
const androidBuild = argv.build !== undefined ? argv.build : androidBuildCurrent + 1;
const iosBuildCurrent = helpers.getBuildNumberFromPbxproj(pathToPbxproj);
const iosBuild = argv.build !== undefined ? argv.build : iosBuildCurrent + 1;

// getting commit message
const messageTemplate = argv.m || argv.message || `release ${version}: increase versions and build numbers`;
const message = messageTemplate.replace(`${version}`, iosBuild > 1 ? `${version}-${iosBuild}` : version);

log.info("\nI'm going to increase the version in:");
log.info(`- package.json (${pathToPackage});`, 1);
log.info(`- ios project (${pathToPbxproj});`, 1);
log.info(`- android project (${pathToGradle}).`, 1);

log.notice(`\nThe version will be changed:`);
log.notice(`- on iOS`, 1);
log.notice(`- from: ${versionCurrent} (${iosBuildCurrent});`, 2);
log.notice(`- to:   ${version} (${iosBuild}).`, 2);
log.notice(`- on android`, 1);
log.notice(`- from: ${versionCurrent} (${androidBuildCurrent});`, 2);
log.notice(`- to:   ${version} (${androidBuild}).`, 2);

if (version === versionCurrent && (iosBuild === iosBuildCurrent || androidBuild === androidBuildCurrent)) {
  log.warning('\nNothing to change in the version. Canceled.');
  process.exit();
}

const confirmVersion = async () => {
  log.line();

  if (versions.length !== 3) {
    log.warning(`I can't understand format of the version "${versionCurrent}".`);
  }

  const answer = await ask(log.info(`Use "${version}" as the next version? [y/n] `, 0, true));
  if (!answer.match(/^y(es)?$/i)) {
    throw 'Process canceled.';
  }
};

const update = confirmVersion()
  .then(() => {
    log.notice('\nUpdating versions');
  })
  .then(() => {
    log.info('Updating version in package.json...', 1);

    helpers.changeVersionInPackage(pathToPackage, version);
    log.success(`Version in package.json changed.`, 2);
  })
  .then(() => {
    log.info('Updating version in xcode project...', 1);

    helpers.changeVersionAndBuildInPbxproj(pathToPbxproj, version, iosBuild);
    log.success(`Version and build number in ios project (pbxproj file) changed.`, 2);
  })
  .then(() => {
    log.info('Updating version in android project...', 1);

    helpers.changeVersionAndBuildInGradle(pathToGradle, version, androidBuild);
    log.success(`Version and build number in android project (gradle file) changed.`, 2);
  });

const postBump = update.then(() => {
  if (!argv.postBump) {
    return;
  }

  log.notice(`\nRunning the post bump command`);
  log.info(argv.postBump, 1);
  log.line();

  const exitCode = helpers.runCommand(argv.postBump, {
    VERSION_UP_VERSION: version,
    VERSION_UP_PREVIOUS_VERSION: versionCurrent,
    VERSION_UP_ANDROID_BUILD: String(androidBuild),
    VERSION_UP_IOS_BUILD: String(iosBuild),
  });
  if (exitCode !== 0) {
    process.exitCode = 1;
    throw `The post bump command ended with code ${exitCode}, so nothing was committed. The version is already changed.`;
  }
});

const commit = postBump.then(async () => {
  log.notice(`\nI'm ready to cooperate with the git!`);
  log.info('I want to make a commit with message:', 1);
  log.info(`"${message}"`, 2);
  const staged = helpers.stagedFiles();
  if (staged.length) {
    log.info('It also includes the files you have staged:', 1);
    staged.forEach((file) => log.info(file, 2));
  }
  const tag = argv.skipTag ? null : helpers.tagName(version, iosBuild);
  if (tag) {
    log.info(`I want to add a tag:`, 1);
    log.info(`"${tag}"`, 2);
  }

  const answer = await ask(log.info(`Do you allow me to do this? [y/n] `, 1, true));
  if (answer.match(/^y(es)?$/i)) {
    helpers.commitVersionIncrease(message, [pathToPackage, pathToPbxproj, pathToGradle], tag);
    log.success(`Commit with files added. Run "git push".`, 1);
  } else {
    log.warning(`Skipped.`, 1);
  }
});

commit
  .then(() => {
    log.success(`\nDone!`);
  })
  .catch((e) => {
    log.line();
    log.error(e);
  });
