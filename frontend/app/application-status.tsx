import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { AppButton } from '@/src/components/common/AppButton';
import { AppCard } from '@/src/components/common/AppCard';
import { AppScreen } from '@/src/components/layout/AppScreen';
import { getApplicantFullName } from '@/src/store/applicationStore';

type StatusStage = 'disbursed' | 'emiPending';

export default function ApplicationStatusScreen() {
  const router = useRouter();
  const [stage, setStage] = useState<StatusStage>('disbursed');
  const applicantName = getApplicantFullName() || 'Applicant';

  useEffect(() => {
    const timer = setTimeout(() => {
      setStage('emiPending');
    }, 2600);

    return () => clearTimeout(timer);
  }, []);

  const isDisbursedStage = stage === 'disbursed';

  return (
    <AppScreen contentStyle={styles.container}>
      <View style={styles.heroWrap}>
        <View style={[styles.heroIcon, isDisbursedStage ? styles.heroIconSuccess : styles.heroIconWarning]}>
          <Ionicons
            name={isDisbursedStage ? 'wallet-outline' : 'calendar-outline'}
            size={36}
            color={isDisbursedStage ? COLORS.success : COLORS.warning}
          />
        </View>
        <Text style={styles.title}>
          {isDisbursedStage ? 'Loan disbursal initiated' : 'EMI setup in progress'}
        </Text>
        <Text style={styles.subtitle}>
          {isDisbursedStage
            ? `${applicantName}, the application has moved into the disbursal stage and the next repayment events will appear shortly.`
            : 'Your account is active, the repayment plan is being prepared, and reminders will be available in notifications.'}
        </Text>
      </View>

      <AppCard style={styles.statusCard}>
        <View style={styles.timelineRow}>
          <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
          <Text style={styles.timelineText}>Application submitted and KYC verified</Text>
        </View>
        <View style={styles.timelineRow}>
          <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
          <Text style={styles.timelineText}>Agreement accepted and live selfie completed</Text>
        </View>
        <View style={styles.timelineRow}>
          <Ionicons
            name={isDisbursedStage ? 'time-outline' : 'checkmark-circle'}
            size={18}
            color={isDisbursedStage ? COLORS.primary : COLORS.success}
          />
          <Text style={styles.timelineText}>
            {isDisbursedStage ? 'Waiting for EMI schedule sync' : 'EMI schedule is ready to review'}
          </Text>
        </View>
      </AppCard>

      <View style={styles.footer}>
        <AppButton
          label="Open dashboard"
          icon="grid-outline"
          onPress={() => router.push('/dashboard')}
        />
        <AppButton
          label="View notifications"
          icon="notifications-outline"
          variant="secondary"
          onPress={() => router.push('/notifications')}
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  heroWrap: {
    alignItems: 'center',
    marginBottom: 24,
  },
  heroIcon: {
    width: 92,
    height: 92,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  heroIconSuccess: {
    backgroundColor: COLORS.successLight,
  },
  heroIconWarning: {
    backgroundColor: COLORS.warningLight,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
  },
  statusCard: {
    gap: 14,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  timelineText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    marginTop: 22,
    gap: 12,
  },
});
