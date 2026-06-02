// Stub for expo-document-picker when package not available
module.exports = {
  getDocumentAsync: async () => ({ canceled: true, assets: [] }),
  DocumentPickerAsset: {},
};
