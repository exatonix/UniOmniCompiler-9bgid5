// Stub for expo-notifications when broken
module.exports = {
  setNotificationHandler: () => {},
  scheduleNotificationAsync: async () => 'stub-id',
  requestPermissionsAsync: async () => ({ status: 'denied', granted: false }),
  getPermissionsAsync: async () => ({ status: 'denied', granted: false }),
  cancelScheduledNotificationAsync: async () => {},
  cancelAllScheduledNotificationsAsync: async () => {},
  getPresentedNotificationsAsync: async () => [],
  setBadgeCountAsync: async () => false,
  addNotificationReceivedListener: () => ({ remove: () => {} }),
  addNotificationResponseReceivedListener: () => ({ remove: () => {} }),
  removeNotificationSubscription: () => {},
  AndroidNotificationPriority: { MIN: 'min', LOW: 'low', DEFAULT: 'default', HIGH: 'high', MAX: 'max' },
};
