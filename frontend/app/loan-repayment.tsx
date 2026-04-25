import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS } from '@/src/constants/colors';
import { AppButton } from '@/src/components/common/AppButton';
import { AppCard } from '@/src/components/common/AppCard';
import { AppHeader } from '@/src/components/common/AppHeader';
import { AppScreen } from '@/src/components/layout/AppScreen';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { useLoanHistoryData, useRepaymentMutation } from '@/src/hooks/useAppData';

const PARTIAL_OPTIONS = ['Rs. 2,000', 'Rs. 5,000', 'Rs. 10,000'];

export default function LoanRepaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ loanId?: string }>();
  const { showToast, showModal } = useFeedback();
  const { data, isLoading } = useLoanHistoryData();
  const repaymentMutation = useRepaymentMutation();
  const [selectedMode, setSelectedMode] = useState<'partial' | 'full'>('partial');
  const [selectedAmount, setSelectedAmount] = useState(PARTIAL_OPTIONS[1]);

  const loan = useMemo(
    () => data?.find((item) => item.id === params.loanId) ?? data?.find((item) => item.status === 'active'),
    [data, params.loanId]
  );

  const handleRepayment = async () => {
    if (!loan) {
      return;
    }

    if (selectedMode === 'full' && !loan.canForeclose) {
      showModal('Full repayment unavailable', 'This loan currently supports partial repayment only.');
      return;
    }

    await repaymentMutation.mutateAsync({
      loanId: loan.id,
      mode: selectedMode,
      amount: selectedMode === 'full' ? loan.outstandingAmount : selectedAmount,
    });

    showToast(
      selectedMode === 'full'
        ? 'Full repayment request submitted.'
        : 'Partial repayment request submitted.',
      'success'
    );
    router.replace('/loan-history');
  };

  if (isLoading || !loan) {
    return (
      <AppScreen contentStyle={styles.loadingState}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Preparing repayment options...</Text>
      </AppScreen>
    );
  }

  return (
    <AppScreen scroll contentStyle={styles.container}>
      <AppHeader title="Loan Repayment" />

      <AppCard style={styles.summaryCard}>
        <Text style={styles.loanType}>{loan.type}</Text>
        <Text style={styles.loanNumber}>{loan.loanNumber}</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Outstanding</Text>
            <Text style={styles.summaryValue}>{loan.outstandingAmount}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Next EMI</Text>
            <Text style={styles.summaryValue}>{loan.nextDueAmount}</Text>
          </View>
        </View>
      </AppCard>

      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[styles.modeCard, selectedMode === 'partial' ? styles.modeCardActive : null]}
          onPress={() => setSelectedMode('partial')}
          activeOpacity={0.88}
        >
          <Text style={styles.modeTitle}>Partial payment</Text>
          <Text style={styles.modeText}>Reduce principal or upcoming EMI pressure.</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeCard, selectedMode === 'full' ? styles.modeCardActive : null]}
          onPress={() => setSelectedMode('full')}
          activeOpacity={0.88}
        >
          <Text style={styles.modeTitle}>Close loan</Text>
          <Text style={styles.modeText}>Repay the outstanding balance in full.</Text>
        </TouchableOpacity>
      </View>

      {selectedMode === 'partial' ? (
        <AppCard>
          <Text style={styles.sectionTitle}>Choose a partial amount</Text>
          <View style={styles.amountList}>
            {PARTIAL_OPTIONS.map((amount) => (
              <TouchableOpacity
                key={amount}
                style={[styles.amountChip, selectedAmount === amount ? styles.amountChipActive : null]}
                onPress={() => setSelectedAmount(amount)}
                activeOpacity={0.88}
              >
                <Text
                  style={[
                    styles.amountChipText,
                    selectedAmount === amount ? styles.amountChipTextActive : null,
                  ]}
                >
                  {amount}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.helperText}>
            Partial repayment support is now available in-app and cached through the query layer.
          </Text>
        </AppCard>
      ) : (
        <AppCard>
          <Text style={styles.sectionTitle}>Full repayment summary</Text>
          <Text style={styles.fullText}>
            Outstanding closure amount: <Text style={styles.fullValue}>{loan.outstandingAmount}</Text>
          </Text>
          <Text style={styles.helperText}>
            Use this when the user wants to complete the loan early instead of just reducing EMI pressure.
          </Text>
        </AppCard>
      )}

      <View style={styles.footer}>
        <AppButton
          label={selectedMode === 'full' ? 'Submit full repayment' : 'Submit partial repayment'}
          icon="wallet-outline"
          onPress={handleRepayment}
          loading={repaymentMutation.isPending}
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: COLORS.background,
    gap: 16,
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: COLORS.background,
  },
  loadingText: {
    color: COLORS.textSecondary,
  },
  summaryCard: {
    gap: 12,
  },
  loanType: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  loanNumber: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 14,
  },
  summaryItem: {
    flex: 1,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  summaryValue: {
    color: COLORS.textPrimary,
    fontWeight: '800',
    fontSize: 18,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  modeCard: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.backgroundGray,
    padding: 16,
  },
  modeCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceTint,
  },
  modeTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  modeText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },
  amountList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  amountChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.backgroundGray,
  },
  amountChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceTint,
  },
  amountChipText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  amountChipTextActive: {
    color: COLORS.primary,
  },
  fullText: {
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontSize: 15,
  },
  fullValue: {
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
  helperText: {
    marginTop: 12,
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  footer: {
    marginTop: 8,
  },
});
