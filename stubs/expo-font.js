// Stub for expo-font when package resolution fails
module.exports = {
  loadAsync: async () => {},
  isLoaded: () => true,
  useFonts: () => [true, null],
  useFont: () => null,
  FontDisplay: { AUTO: 'auto', BLOCK: 'block', SWAP: 'swap', FALLBACK: 'fallback', OPTIONAL: 'optional' },
};
