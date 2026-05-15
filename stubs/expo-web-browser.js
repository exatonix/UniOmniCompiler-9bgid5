// Stub for expo-web-browser when package resolution fails
// This provides no-op implementations of the commonly used APIs
module.exports = {
  openBrowserAsync: async (url, options) => ({ type: 'opened', url }),
  openAuthSessionAsync: async (url, redirectUrl, options) => ({ type: 'cancel' }),
  dismissBrowser: () => {},
  dismissAuthSession: () => {},
  coolDownAsync: async () => {},
  warmUpAsync: async () => {},
  mayInitWithUrlAsync: async () => {},
  getCustomTabsSupportingBrowsersAsync: async () => ({ browsers: [], preferredBrowserPackage: undefined, defaultBrowserPackage: undefined, servicePackage: undefined }),
};
