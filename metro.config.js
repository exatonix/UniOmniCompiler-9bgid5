const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Fix: expo-web-browser package is missing/broken after pnpm lockfile update (dependabot bump)
// Redirect all imports of expo-web-browser to our no-op stub
const STUB_MAP = {
  'expo-web-browser': path.resolve(__dirname, 'stubs/expo-web-browser.js'),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (STUB_MAP[moduleName]) {
    return { type: 'sourceFile', filePath: STUB_MAP[moduleName] };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
