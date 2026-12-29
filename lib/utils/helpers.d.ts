declare const helpers: {
    versions(raw: string): string[];
    version(raw: string, flag: boolean, reset?: boolean): number;
    getPackageInfo(pathToFile: string): any;
    findPbxproj(pathToIos: string, name: string): string;
    getBuildNumberFromGradle(pathToGradle: string): number;
    getBuildNumberFromPbxproj(pathToPbxproj: string): number;
    changeVersionInPackage(pathToFile: string, version: string): void;
    changeVersionAndBuildInPbxproj(pathToFile: string, version: string, build: number): void;
    changeVersionAndBuildInGradle(pathToFile: string, version: string, build: number): void;
    tagName(version: string, build: number): string;
    runCommand(command: string, env?: Record<string, string>): number;
    stagedFiles(): string[];
    commitVersionIncrease(message: string, pathsToAdd: string[], tag?: string | null): void;
};
export default helpers;
