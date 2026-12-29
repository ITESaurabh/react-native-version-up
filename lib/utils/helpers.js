"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
var fs_1 = require("fs");
var child_process_1 = require("child_process");
var helpers = {
    versions: function (raw) {
        return typeof raw === 'string' ? raw.split('.') : [];
    },
    version: function (raw, flag, reset) {
        if (reset === void 0) { reset = false; }
        if (reset) {
            return 0;
        }
        var parsed = parseInt(raw);
        var value = parsed >= 0 ? parsed : 0;
        return flag ? value + 1 : value;
    },
    getPackageInfo: function (pathToFile) {
        return JSON.parse((0, fs_1.readFileSync)(pathToFile, 'utf8'));
    },
    // Reads the real folder name: with the wrong capitals macOS opens it, but `git add` skips it.
    findPbxproj: function (pathToIos, name) {
        var files = (0, fs_1.existsSync)(pathToIos) ? (0, fs_1.readdirSync)(pathToIos) : [];
        var projects = files.filter(function (file) { return file.endsWith('.xcodeproj'); });
        var project = projects.length === 1 ? projects[0] : "".concat(name, ".xcodeproj");
        return "".concat(pathToIos, "/").concat(project, "/project.pbxproj");
    },
    getBuildNumberFromGradle: function (pathToGradle) {
        var content = (0, fs_1.readFileSync)(pathToGradle, 'utf8');
        var match = content.match(/(\s*versionCode\s+["']?)(\d+)(["']?\s*)/);
        if (match && match[2]) {
            return parseInt(match[2]);
        }
        return 1;
    },
    getBuildNumberFromPbxproj: function (pathToPbxproj) {
        var content = (0, fs_1.readFileSync)(pathToPbxproj, 'utf8');
        var match = content.match(/(CURRENT_PROJECT_VERSION = )(\d+)/);
        if (match && match[2]) {
            return parseInt(match[2]);
        }
        return 1;
    },
    changeVersionInPackage: function (pathToFile, version) {
        var packageContent = (0, fs_1.readFileSync)(pathToFile, 'utf8');
        packageContent = packageContent.replace(/("version":\s*")([\d.]+)(")/g, "$1".concat(version, "$3"));
        (0, fs_1.writeFileSync)(pathToFile, packageContent, 'utf8');
    },
    changeVersionAndBuildInPbxproj: function (pathToFile, version, build) {
        var content = (0, fs_1.readFileSync)(pathToFile, 'utf8');
        content = content.replace(/(MARKETING_VERSION = )([\d.]+)/g, "$1".concat(version));
        content = content.replace(/(CURRENT_PROJECT_VERSION = )(\d+)/g, "$1".concat(build));
        (0, fs_1.writeFileSync)(pathToFile, content, 'utf8');
    },
    changeVersionAndBuildInGradle: function (pathToFile, version, build) {
        var content = (0, fs_1.readFileSync)(pathToFile, 'utf8');
        content = content.replace(/(\s*versionName\s+["']?)([\d.]+)(["']?\s*)/g, "$1".concat(version, "$3"));
        content = content.replace(/(\s*versionCode\s+["']?)(\d+)(["']?\s*)/g, "$1".concat(build, "$3"));
        (0, fs_1.writeFileSync)(pathToFile, content, 'utf8');
    },
    tagName: function (version, build) {
        return build > 1 ? "v".concat(version, "-").concat(build) : "v".concat(version);
    },
    runCommand: function (command, env) {
        if (env === void 0) { env = {}; }
        var status = (0, child_process_1.spawnSync)(command, {
            shell: true,
            stdio: 'inherit',
            env: __assign(__assign({}, process.env), env),
        }).status;
        return status !== null && status !== void 0 ? status : 1;
    },
    stagedFiles: function () {
        var stdout = (0, child_process_1.spawnSync)('git', ['diff', '--cached', '--name-only'], { encoding: 'utf8' }).stdout;
        return (stdout || '').split('\n').filter(Boolean);
    },
    commitVersionIncrease: function (message, pathsToAdd, tag) {
        if (tag === void 0) { tag = null; }
        // No shell here: cmd.exe doesn't treat '...' as quotes.
        var git = function () {
            var args = [];
            for (var _i = 0; _i < arguments.length; _i++) {
                args[_i] = arguments[_i];
            }
            return (0, child_process_1.execFileSync)('git', args, { stdio: 'pipe' });
        };
        git.apply(void 0, __spreadArray(['add'], pathsToAdd, false));
        git('commit', '-m', message);
        if (tag) {
            git('tag', '-a', tag, '-m', message);
        }
    },
};
exports.default = helpers;
//# sourceMappingURL=helpers.js.map