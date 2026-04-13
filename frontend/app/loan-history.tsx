import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { MOCK_LOANS } from '@/src/constants/mockData';

export default function LoanHistoryScreen() {
  const router = useRouter();
  const historyLoans = MOCK_LOANS.slice(1);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return COLORS.success;
      case 'completed':
        return COLORS.info;
      case 'pending':
        return COLORS.warning;
      default:
        return COLORS.gray400;
    }
  };

  const handleDownload = (loanNumber: string) => {
    Alert.alert('Download', `Downloading statement for ${loanNumber}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Loan History</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.subtitle}>Previous and other loan records</Text>

          {historyLoans.map((loan) => (
            <View key={loan.id} style={styles.loanCard}>
              <View style={styles.loanHeader}>
                <View>
                  <Text style={styles.loanType}>{loan.type}</Text>
                  <Text style={styles.loanNumber}>{loan.loanNumber}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(loan.status) + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(loan.status) },
                    ]}
                  >
                    {loan.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.loanDetails}>
                <View style={styles.loanDetailItem}>
                  <Text style={styles.loanDetailLabel}>Loan Amount</Text>
                  <Text style={styles.loanDetailValue}>{loan.amount}</Text>
                </View>
                <View style={styles.loanDetailItem}>
                  <Text style={styles.loanDetailLabel}>Monthly EMI</Text>
                  <Text style={styles.loanDetailValue}>{loan.emi}</Text>
                </View>
                <View style={styles.loanDetailItem}>
                  <Text style={styles.loanDetailLabel}>Next Due Date</Text>
                  <Text style={styles.loanDetailValue}>{loan.dueDate}</Text>
                </View>
              </View>

              {loan.status === 'active' ? (
                <View style={styles.loanProgressContainer}>
                  <View style={styles.loanProgressBar}>
                    <View
                      style={[
                        styles.loanProgressFill,
                        { width: `${loan.progress * 100}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.loanProgressText}>
                    {Math.round(loan.progress * 100)}% Paid
                  </Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={styles.downloadButton}
                onPress={() => handleDownload(loan.loanNumber)}
              >
                <Ionicons name="download-outline" size={18} color={COLORS.primary} />
                <Text style={styles.downloadButtonText}>Download Statement</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 18,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSpacer: {
    width: 42,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  loanCard: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 16,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  loanType: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  loanNumber: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  loanDetails: {
    gap: 12,
    marginBottom: 16,
  },
  loanDetailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  loanDetailLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  loanDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  loanProgressContainer: {
    marginBottom: 16,
  },
  loanProgressBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 8,
  },
  loanProgressFill: {
    height: '100%',
    backgroundColor: COLORS.success,
  },
  loanProgressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accentLight,
    borderRadius: 12,
    paddingVertical: 13,
    gap: 8,
  },
  downloadButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
});



