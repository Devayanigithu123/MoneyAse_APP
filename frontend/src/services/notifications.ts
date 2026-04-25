import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestAppNotificationPermission() {
  if (Platform.OS === 'web') {
    return { granted: false, reason: 'Notifications preview is available on device builds only.' };
  }

  const existing = await Notifications.getPermissionsAsync();

  if (existing.granted) {
    return { granted: true, reason: null };
  }

  const requested = await Notifications.requestPermissionsAsync();
  return {
    granted: requested.granted,
    reason: requested.granted ? null : 'Permission was not granted.',
  };
}

export async function scheduleRepaymentReminder() {
  if (Platform.OS === 'web') {
    return false;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'MoneyAse repayment reminder',
      body: 'Your next EMI is coming up soon. You can part-pay or close the loan inside the app.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
    },
  });

  return true;
}
