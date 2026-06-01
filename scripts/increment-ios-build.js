#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function incrementPatchVersion(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);

  if (!match) {
    throw new Error('expo.version must use major.minor.patch format');
  }

  return `${match[1]}.${match[2]}.${Number.parseInt(match[3], 10) + 1}`;
}

const packageJsonPath = path.join(process.cwd(), 'package.json');
const packageLockJsonPath = path.join(process.cwd(), 'package-lock.json');
const appJsonPath = path.join(process.cwd(), 'app.json');
const appJson = readJson(appJsonPath);
const packageJson = readJson(packageJsonPath);
const packageLockJson = fs.existsSync(packageLockJsonPath)
  ? readJson(packageLockJsonPath)
  : null;
const currentVersion = appJson.expo?.version;
const currentBuildNumber = Number.parseInt(appJson.expo?.ios?.buildNumber ?? '0', 10);

if (typeof currentVersion !== 'string') {
  throw new Error('expo.version must be a semantic version string');
}

if (!Number.isInteger(currentBuildNumber) || currentBuildNumber < 0) {
  throw new Error('expo.ios.buildNumber must be a non-negative integer string');
}

const nextVersion = incrementPatchVersion(currentVersion);
const nextBuildNumber = String(currentBuildNumber + 1);
appJson.expo.version = nextVersion;
appJson.expo.ios.buildNumber = nextBuildNumber;
packageJson.version = nextVersion;

if (packageLockJson) {
  packageLockJson.version = nextVersion;
  packageLockJson.packages[''].version = nextVersion;
}

writeJson(appJsonPath, appJson);
writeJson(packageJsonPath, packageJson);

if (packageLockJson) {
  writeJson(packageLockJsonPath, packageLockJson);
}

console.log(`Updated app version: ${currentVersion} -> ${nextVersion}`);
console.log(`Updated iOS build number: ${currentBuildNumber} -> ${nextBuildNumber}`);
