// Stub for expo-web-browser when package resolution fails
// This provides no-op implementations of ALL commonly used APIs
module.exports = {
  openBrowserAsync: async (url, options) => ({ type: 'opened', url }),
  openAuthSessionAsync: async (url, redirectUrl, options) => ({ type: 'cancel' }),
  dismissBrowser: () => {},
  dismissAuthSession: () => {},
  coolDownAsync: async () => {},
  warmUpAsync: async () => {},
  mayInitWithUrlAsync: async () => {},
  maybeCompleteAuthSession: (options) => ({ type: 'failed', message: 'expo-web-browser stub' }),
  getCustomTabsSupportingBrowsersAsync: async () => ({
    browsers: [],
    preferredBrowserPackage: undefined,
    defaultBrowserPackage: undefined,
    servicePackage: undefined,
  }),
  WebBrowserResultType: {
    CANCEL: 'cancel',
    DISMISS: 'dismiss',
    OPENED: 'opened',
    LOCKED: 'locked',
  },
};
