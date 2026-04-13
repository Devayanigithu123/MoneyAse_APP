import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { getApplicantFullName } from '@/src/store/applicationStore';

type StatusStage = 'disbursed' | 'emiPending';

export default function ApplicationStatusScreen() {
  const router = useRouter();
  const [stage, setStage] = useState<StatusStage>('disbursed');
  const applicantName = getApplicantFullName();

  useEffect(() => {
    const timer = setTimeout(() => {
      setStage('emiPending');
    }, 3200);

    return () => clearTimeout(timer);
  }, []);

  const isDisbursedStage = stage === 'disbursed';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.glowLeft} />
      <View style={styles.glowRight} />

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.iconRow}>
            <View style={[styles.iconBadge, isDisbursedStage ? styles.iconBadgePrimary : styles.iconBadgeSecondary]}>
              <Ionicons
                name={isDisbursedStage ? 'wallet' : 'information-circle'}
                size={38}
                color={isDisbursedStage ? COLORS.success : COLORS.primary}
              />
            </View>
          </View>

          <Text style={styles.title}>
            {isDisbursedStage ? 'Congratulations, Loan Disbursed!' : 'Active - EMI Pending'}
          </Text>

          <Text style={styles.subtitle}>
            {isDisbursedStage
              ? `${applicantName}, your loan amount has been successfully scheduled for disbursement to your registered bank account.`
              : 'Your application is active and the EMI schedule is now pending as the next post-disbursal action.'}
          </Text>

          <Text style={styles.bodyText}>
            {isDisbursedStage
              ? 'Please come back later for more transactions and account activity updates.'
              : 'For any assistance, please feel free to contact our support team at +91 9980803322.'}
          </Text>

          {isDisbursedStage ? (
            <>
              <View style={styles.statusPill}>
                <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                <Text style={styles.statusPillText}>Disbursal initiated successfully</Text>
              </View>
              <Text style={styles.autoText}>Updating your status automatically...</Text>
            </>
          ) : (
            <>
              <View style={[styles.statusPill, styles.pendingPill]}>
                <Ionicons name="lock-closed" size={16} color={COLORS.warning} />
                <Text style={[styles.statusPillText, styles.pendingPillText]}>
                  Active - EMI Pending
                </Text>
              </View>

              <TouchableOpacity
                style={styles.dashboardButton}
                onPress={() => router.push('/dashboard')}
                activeOpacity={0.85}
              >
                <Text style={styles.dashboardButtonText}>Continue to Dashboard</Text>
                <Ionicons name="arrow-forward" size={18} color={COLORS.textWhite} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  glowLeft: {
    position: 'absolute',
    left: -90,
    top: 120,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(147, 197, 253, 0.18)',
  },
  glowRight: {
    position: 'absolute',
    right: -70,
    bottom: 120,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(96, 165, 250, 0.16)',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.background,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 28,
    alignItems: 'center',
    shadowColor: 'rgba(15, 23, 42, 0.2)',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 10,
  },
  iconRow: {
    marginBottom: 18,
  },
  iconBadge: {
    width: 82,
    height: 82,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgePrimary: {
    backgroundColor: '#ECFDF5',
  },
  iconBadgeSecondary: {
    backgroundColor: '#DBEAFE',
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 14,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 14,
  },
  bodyText: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 18,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#ECFDF5',
    marginBottom: 14,
  },
  statusPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.success,
  },
  pendingPill: {
    backgroundColor: '#FEF3C7',
    marginBottom: 22,
  },
  pendingPillText: {
    color: '#B45309',
  },
  autoText: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  dashboardButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  dashboardButtonText: {
    color: COLORS.textWhite,
    fontSize: 16,
    fontWeight: '700',
  },
});


