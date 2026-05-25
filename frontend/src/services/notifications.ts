import { Platform } from 'react-native';
import Constants from 'expo-constants';

async function getNotifications() {
  const Notifications = await import('expo-notifications');

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  return Notifications;
}

function isExpoGo() {
  return Constants.appOwnership === 'expo';
}

export async function requestAppNotificationPermission() {
  if (Platform.OS === 'web' || isExpoGo()) {
    return { granted: false, reason: 'Notifications preview is available on device builds only.' };
  }

  const Notifications = await getNotifications();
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
  if (Platform.OS === 'web' || isExpoGo()) {
    return false;
  }

  const Notifications = await getNotifications();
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
