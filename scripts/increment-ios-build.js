#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const appJsonPath = path.join(process.cwd(), 'app.json');
const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
const currentBuildNumber = Number.parseInt(appJson.expo?.ios?.buildNumber ?? '0', 10);

if (!Number.isInteger(currentBuildNumber) || currentBuildNumber < 0) {
  throw new Error('expo.ios.buildNumber must be a non-negative integer string');
}

const nextBuildNumber = String(currentBuildNumber + 1);
appJson.expo.ios.buildNumber = nextBuildNumber;
fs.writeFileSync(appJsonPath, `${JSON.stringify(appJson, null, 2)}\n`);

console.log(`Updated iOS build number: ${currentBuildNumber} -> ${nextBuildNumber}`);
