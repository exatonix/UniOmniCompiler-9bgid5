const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// ── Stub Map: broken package entry points → no-op local stubs ─────────────────
// These packages have missing/corrupt index.js after lockfile updates.
// Each stub provides the full public API as no-ops so the build proceeds.
const STUB_MAP = {
  'expo-web-browser':    path.resolve(__dirname, 'stubs/expo-web-browser.js'),
  'expo-auth-session':   path.resolve(__dirname, 'stubs/expo-auth-session.js'),
  'expo-linear-gradient':path.resolve(__dirname, 'stubs/expo-linear-gradient.js'),
  'expo-font':           path.resolve(__dirname, 'stubs/expo-font.js'),
  'expo-notifications':  path.resolve(__dirname, 'stubs/expo-notifications.js'),
  'expo-document-picker':path.resolve(__dirname, 'stubs/expo-document-picker.js'),
  'expo-file-system':    path.resolve(__dirname, 'stubs/expo-file-system.js'),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (STUB_MAP[moduleName]) {
    return { type: 'sourceFile', filePath: STUB_MAP[moduleName] };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
