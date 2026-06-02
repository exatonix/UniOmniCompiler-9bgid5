// Stub for expo-file-system when package not available  
module.exports = {
  documentDirectory: null,
  cacheDirectory: null,
  EncodingType: { UTF8: 'utf8', Base64: 'base64' },
  writeAsStringAsync: async () => {},
  readAsStringAsync: async () => '',
  getInfoAsync: async () => ({ exists: false, isDirectory: false }),
  readDirectoryAsync: async () => [],
  makeDirectoryAsync: async () => {},
  deleteAsync: async () => {},
  copyAsync: async () => {},
  moveAsync: async () => {},
  downloadAsync: async (uri) => ({ uri, status: 200, headers: {} }),
};
