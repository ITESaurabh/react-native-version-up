<h1 align="center">react-native-version-up</h1>

<p align="center">
  <b>The easiest way to bump your React Native CLI app's version and build number.</b><br>
  One command updates <code>package.json</code>, iOS and Android, then commits and tags it for you.<br>
  No opening Xcode, no editing Gradle files, no config.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@itesaurabh/react-native-version-up"><b>npm</b></a>
  &nbsp;·&nbsp;
  <a href="#install"><b>Install</b></a>
  &nbsp;·&nbsp;
  <a href="#options">Options</a>
  &nbsp;·&nbsp;
  <a href="CHANGELOG.md">Changelog</a>
  &nbsp;·&nbsp;
  <a href="https://discord.gg/DaKyJ3q9rF">Discord</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ITESaurabh/react-native-version-up/issues">Report a problem</a>
</p>

## Requirements

- A React Native CLI project, React Native 0.71 or newer
- Node.js 12 or newer

**Expo is not supported yet.** Expo keeps the version in `app.json`, which this
tool doesn't change.

<details>
<summary>My app was created before React Native 0.71</summary>

Android works as it is. On iOS, the version is written directly in `Info.plist`,
so do this once:

1. In `ios/<your app>/Info.plist`, set `CFBundleShortVersionString` to
   `$(MARKETING_VERSION)` and `CFBundleVersion` to `$(CURRENT_PROJECT_VERSION)`.
2. In Xcode, select your app target and set **Version** and **Build** in the
   **General** tab.

If your `Info.plist` already has those two values, there is nothing to do.
</details>

## Install

```sh
yarn add -D @itesaurabh/react-native-version-up
```

Or with npm:

```sh
npm install --save-dev @itesaurabh/react-native-version-up
```

Then add a script to your app's `package.json`, and check that it has a `version`:

```json
{
  "name": "your-project-name",
  "version": "1.0.0",
  "scripts": {
    "version:up": "node ./node_modules/@itesaurabh/react-native-version-up/lib/index.js"
  }
}
```

## Usage

| Command | Version | Build numbers |
|---|---|---|
| `yarn version:up --major` | 1.4.1 → 2.0.0 | + 1 |
| `yarn version:up --minor` | 1.4.1 → 1.5.0 | + 1 |
| `yarn version:up --patch` | 1.4.1 → 1.4.2 | + 1 |
| `yarn version:up` | stays the same | + 1 |
| `yarn version:up --patch --build 50` | 1.4.1 → 1.4.2 | 50 on both platforms |

With npm, put `--` before the options: `npm run version:up -- --patch`.

These are the values it changes:

| File | Version | Build number |
|---|---|---|
| `package.json` | `version` | |
| iOS: `project.pbxproj` | `MARKETING_VERSION` | `CURRENT_PROJECT_VERSION` |
| Android: `build.gradle` | `versionName` | `versionCode` |

It asks before changing any files, and again before the git commit and tag.

<details>
<summary>What a run looks like</summary>

```
$ yarn version:up --patch

I'm going to increase the version in:
  - package.json (./package.json);
  - ios project (./ios/packagename.xcodeproj/project.pbxproj);
  - android project (./android/app/build.gradle).

The version will be changed:
  - on iOS
    - from: 1.4.1 (6);
    - to:   1.4.2 (7).
  - on android
    - from: 1.4.1 (30);
    - to:   1.4.2 (31).

Use "1.4.2" as the next version? [y/n] y

Updating versions
  Updating version in package.json...
    Version in package.json changed.
  Updating version in xcode project...
    Version and build number in ios project (pbxproj file) changed.
  Updating version in android project...
    Version and build number in android project (gradle file) changed.

I'm ready to cooperate with the git!
  I want to make a commit with message:
    "release 1.4.2-7: increase versions and build numbers"
  I want to add a tag:
    "v1.4.2-7"
  Do you allow me to do this? [y/n] y
  Commit with files added. Run "git push".

Done!
```
</details>

The `-7` in the commit message and the tag is the iOS build number. It is left out when that number is 1.

## Options

| Option | Value | What it does |
|---|---|---|
| `--major` | | Raises the first number and resets the other two |
| `--minor` | | Raises the second number and resets the last |
| `--patch` | | Raises the last number |
| `--build` | number | Sets the build number on both platforms. Default: each platform's current number + 1 |
| `--message`, `-m` | text | Commit message. Default: `release <version>-<build>: increase versions and build numbers` |
| `--postBump` | command | Runs a command [before the commit](#run-your-own-command) |
| `--skipTag` | | Commits without creating a tag |
| `--pathToPackage` | path | Default: `./package.json` |
| `--pathToPbxproj` | path | Default: the only `.xcodeproj` in `./ios`. If there are several or none, `./ios/<package name>.xcodeproj/project.pbxproj` |
| `--pathToGradle` | path | Default: `./android/app/build.gradle` |

### Run your own command

```json
{
  "scripts": {
    "version:up": "node ./node_modules/@itesaurabh/react-native-version-up/lib/index.js --postBump \"node scripts/changelog.js\""
  }
}
```

The command runs in the same terminal, so it can ask its own questions. To put
the files it changes into the version commit, run `git add` on them in your
command; the commit takes everything that is staged. If the command exits with
an error, nothing is committed and the version files stay changed.

It gets these environment variables:

| Variable | Example |
|---|---|
| `VERSION_UP_VERSION` | `1.4.2` |
| `VERSION_UP_PREVIOUS_VERSION` | `1.4.1` |
| `VERSION_UP_ANDROID_BUILD` | `31` |
| `VERSION_UP_IOS_BUILD` | `7` |

## Development

Needs Node.js 24 (see `.nvmrc`). Corepack, which ships with it, provides the Yarn 1
version pinned in `package.json`.

```sh
corepack enable
yarn install
yarn test
yarn build    # compiles src into lib
```

`lib` is committed, so run `yarn build` after changing `src` and include the
result in your pull request.

## Help

- [ITE Dojo on Discord](https://discord.gg/DaKyJ3q9rF) for questions and support.
- [Report a bug or ask for a feature](https://github.com/ITESaurabh/react-native-version-up/issues).
  Mention your operating system, React Native and Node.js versions, and the
  command you ran.

Pull requests are welcome.

## Credits

[gustarus](https://github.com/gustarus) created the original
[react-native-version-up](https://github.com/gustarus/react-native-version-up).
This package is a fork of
[gdulik's version](https://github.com/gdulik/react-native-version-up), which
added separate iOS and Android build numbers and `.pbxproj` support.

## License

[ISC](LICENSE)
