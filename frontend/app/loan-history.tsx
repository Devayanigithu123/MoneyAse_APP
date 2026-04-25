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
import { useLoanHistoryData } from '@/src/hooks/useAppData';

export default function LoanHistoryScreen() {
  const router = useRouter();
  const { showToast } = useFeedback();
  const { data, isLoading } = useLoanHistoryData();

  return (
    <AppScreen scroll contentStyle={styles.container}>
      <AppHeader title="Loan History" />
      <Text style={styles.subtitle}>Repayment progress, completed closures, and flexible repayment actions live here.</Text>

      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading loan records...</Text>
        </View>
      ) : (
        data?.map((loan) => (
          <AppCard key={loan.id} style={styles.loanCard}>
            <View style={styles.loanHeader}>
              <View>
                <Text style={styles.loanType}>{loan.type}</Text>
                <Text style={styles.loanNumber}>{loan.loanNumber}</Text>
              </View>
              <View
                style={[
                  styles.statusPill,
                  loan.status === 'completed'
                    ? styles.statusCompleted
                    : loan.status === 'active'
                      ? styles.statusActive
                      : styles.statusPending,
                ]}
              >
                <Text style={styles.statusText}>{loan.status.toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Loan amount</Text>
                <Text style={styles.detailValue}>{loan.amount}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Outstanding</Text>
                <Text style={styles.detailValue}>{loan.outstandingAmount}</Text>
              </View>
            </View>

            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>EMI</Text>
                <Text style={styles.detailValue}>{loan.emi}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Due date</Text>
                <Text style={styles.detailValue}>{loan.dueDate}</Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${loan.progress * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>{Math.round(loan.progress * 100)}% repaid</Text>

            <View style={styles.actionRow}>
              {loan.status === 'active' ? (
                <>
                  <View style={styles.actionHalf}>
                    <AppButton
                      label="Repay"
                      icon="wallet-outline"
                      onPress={() => router.push(`/loan-repayment?loanId=${loan.id}`)}
                    />
                  </View>
                  <View style={styles.actionHalf}>
                    <AppButton
                      label="Statement"
                      icon="download-outline"
                      variant="secondary"
                      onPress={() => showToast(`Statement queued for ${loan.loanNumber}.`, 'info')}
                    />
                  </View>
                </>
              ) : (
                <AppButton
                  label="Download statement"
                  icon="download-outline"
                  variant="secondary"
                  onPress={() => showToast(`Statement queued for ${loan.loanNumber}.`, 'info')}
                />
              )}
            </View>
          </AppCard>
        ))
      )}

      <TouchableOpacity style={styles.backLink} onPress={() => router.push('/dashboard')}>
        <Ionicons name="arrow-back" size={16} color={COLORS.primary} />
        <Text style={styles.backLinkText}>Back to dashboard</Text>
      </TouchableOpacity>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: COLORS.background,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 18,
  },
  loadingState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  loadingText: {
    color: COLORS.textSecondary,
  },
  loanCard: {
    marginBottom: 16,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  loanType: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  loanNumber: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  statusActive: {
    backgroundColor: COLORS.successLight,
  },
  statusCompleted: {
    backgroundColor: COLORS.infoLight,
  },
  statusPending: {
    backgroundColor: COLORS.warningLight,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  detailValue: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.gray200,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 999,
  },
  progressText: {
    textAlign: 'right',
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionHalf: {
    flex: 1,
  },
  backLink: {
    marginTop: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  backLinkText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
