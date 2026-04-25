import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { AppButton } from '@/src/components/common/AppButton';
import { AppCard } from '@/src/components/common/AppCard';
import { AppHeader } from '@/src/components/common/AppHeader';
import { AppScreen } from '@/src/components/layout/AppScreen';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { useMarkNotificationRead, useNotificationsData } from '@/src/hooks/useAppData';
import { getApplicationData } from '@/src/store/applicationStore';
import { scheduleRepaymentReminder } from '@/src/services/notifications';

export default function NotificationsScreen() {
  const router = useRouter();
  const { showToast } = useFeedback();
  const { data, isLoading } = useNotificationsData();
  const markRead = useMarkNotificationRead();
  const application = getApplicationData();

  const handleAction = async (notificationId: string, category: string) => {
    await markRead.mutateAsync(notificationId);

    if (category === 'repayment') {
      router.push('/loan-repayment?loanId=1');
      return;
    }

    if (category === 'support') {
      router.push('/account-details');
      return;
    }

    router.push('/dashboard');
  };

  const handleReminderPreview = async () => {
    const scheduled = await scheduleRepaymentReminder();
    showToast(
      scheduled
        ? 'Repayment reminder scheduled on your device.'
        : application.notificationOptIn
          ? 'Reminder preview works on supported device builds.'
          : 'Enable notifications during onboarding to test this flow.',
      scheduled ? 'success' : 'warning'
    );
  };

  return (
    <AppScreen scroll contentStyle={styles.container}>
      <AppHeader title="Notifications" />

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Notification flows</Text>
        <Text style={styles.heroText}>
          This screen now supports cached notification data, read-state transitions, and optional device reminder scheduling.
        </Text>
        <AppButton
          label="Schedule reminder preview"
          icon="notifications-outline"
          variant="secondary"
          onPress={handleReminderPreview}
        />
      </View>

      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading updates...</Text>
        </View>
      ) : (
        data?.map((item) => (
          <AppCard key={item.id} style={styles.notificationCard}>
            <View style={styles.notificationHeader}>
              <View style={styles.titleRow}>
                <Text style={styles.notificationTitle}>{item.title}</Text>
                {item.unread ? <View style={styles.unreadDot} /> : null}
              </View>
              <Text style={styles.notificationTime}>{item.time}</Text>
            </View>

            <Text style={styles.notificationMessage}>{item.message}</Text>

            <TouchableOpacity
              style={styles.actionLink}
              onPress={() => handleAction(item.id, item.category)}
              activeOpacity={0.88}
            >
              <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
              <Text style={styles.actionText}>{item.actionLabel ?? 'Open'}</Text>
            </TouchableOpacity>
          </AppCard>
        ))
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: COLORS.background,
    gap: 16,
  },
  heroCard: {
    backgroundColor: COLORS.surfaceTint,
    borderRadius: 22,
    padding: 18,
    gap: 12,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  heroText: {
    color: COLORS.textSecondary,
    lineHeight: 21,
    fontSize: 14,
  },
  loadingState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 10,
  },
  loadingText: {
    color: COLORS.textSecondary,
  },
  notificationCard: {
    gap: 12,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  notificationTime: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  notificationMessage: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  actionLink: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});