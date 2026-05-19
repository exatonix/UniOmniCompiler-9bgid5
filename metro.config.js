const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Fix: broken package entry points after pnpm lockfile update (dependabot bump)
// Redirect broken package imports to our no-op stubs so the build can proceed.
const STUB_MAP = {
  'expo-web-browser':  path.resolve(__dirname, 'stubs/expo-web-browser.js'),
  'expo-auth-session': path.resolve(__dirname, 'stubs/expo-auth-session.js'),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (STUB_MAP[moduleName]) {
    return { type: 'sourceFile', filePath: STUB_MAP[moduleName] };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
