import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import {
  getApplicantFullName,
  updateApplicationData,
  useApplicationStore,
} from '@/src/store/applicationStore';
import { completeQuessAgreementDisbursementFlow } from '@/src/services/backendApi';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';

export default function LoanAgreementScreen() {
  const router = useRouter();
  const { showModal } = useFeedback();
  const application = useApplicationStore();
  const [accepted, setAccepted] = useState(application.agreementAccepted);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const applicantName = getApplicantFullName();

  const handleContinue = async () => {
    if (!accepted) {
      return;
    }

    try {
      setIsSubmitting(true);
      await completeQuessAgreementDisbursementFlow('12121');
      updateApplicationData({ agreementAccepted: true });
      router.push('/application-status');
    } catch (requestError) {
      showModal(
        'Agreement flow failed',
        requestError instanceof Error
          ? requestError.message
          : 'Unable to complete agreement and OTP verification. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Loan Agreement</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '100%' }]} />
          </View>
          <Text style={styles.progressText}>Step 4 of 4</Text>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Agreement Review</Text>
          <Text style={styles.heroSubtitle}>
            Applicant {applicantName} has completed KYC and live selfie verification. Review the
            key terms before final submission.
          </Text>
        </View>

        <View style={styles.agreementCard}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionLabel}>Applicant</Text>
            <Text style={styles.sectionValue}>{applicantName}</Text>
          </View>

          <View style={styles.sectionRow}>
            <Text style={styles.sectionLabel}>Registered Mobile</Text>
            <Text style={styles.sectionValue}>{application.mobile}</Text>
          </View>

          <View style={styles.sectionRow}>
            <Text style={styles.sectionLabel}>KYC Status</Text>
            <Text style={styles.sectionValue}>Verified</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.termsTitle}>Key Terms</Text>

          <View style={styles.termRow}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={styles.termText}>
              I confirm that the details entered in the application form are correct.
            </Text>
          </View>

          <View style={styles.termRow}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={styles.termText}>
              I authorize MoneyAse to process the application and verify my KYC data.
            </Text>
          </View>

          <View style={styles.termRow}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={styles.termText}>
              I agree to the loan terms, repayment schedule, and communication consent policy.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.acceptRow}
          activeOpacity={0.85}
          onPress={() => setAccepted((current: boolean) => !current)}
        >
          <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
            {accepted ? <Ionicons name="checkmark" size={14} color={COLORS.textWhite} /> : null}
          </View>
          <Text style={styles.acceptText}>
            I have read and accepted the agreement, consent terms, and repayment conditions.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, !accepted && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!accepted || isSubmitting}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>{isSubmitting ? 'Processing...' : 'Accept Agreement'}</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.textWhite} />
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  content: {
    paddingHorizontal: 20,
    paddingBottom: 34,
  },
  progressContainer: {
    marginBottom: 18,
  },
  progressBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.gray200,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.success,
  },
  progressText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  heroCard: {
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    padding: 20,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  agreementCard: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 18,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 10,
  },
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  sectionValue: {
    flex: 1,
    textAlign: 'right',
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray200,
    marginVertical: 10,
  },
  termsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  termRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  termText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  acceptRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  acceptText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonDisabled: {
    backgroundColor: COLORS.gray300,
  },
  buttonText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 17,
  },
});
