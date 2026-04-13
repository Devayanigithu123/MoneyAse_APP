import React from 'react';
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
  getMaskedAadhaar,
  useApplicationStore,
} from '@/src/store/applicationStore';

export default function KYCVerifiedScreen() {
  const router = useRouter();
  const application = useApplicationStore();
  const applicantName = getApplicantFullName();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <View style={styles.successContainer}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark-circle" size={104} color={COLORS.success} />
          </View>
          <Text style={styles.successTitle}>KYC Verified</Text>
          <Text style={styles.successSubtitle}>
            Your applicant details are verified and ready for the live selfie step.
          </Text>
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>Verified Applicant Details</Text>

          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={22} color={COLORS.primary} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Full Name</Text>
              <Text style={styles.detailValue}>{applicantName}</Text>
            </View>
            <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={22} color={COLORS.primary} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Mobile Number</Text>
              <Text style={styles.detailValue}>{application.mobile}</Text>
            </View>
            <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons name="mail-outline" size={22} color={COLORS.primary} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Email Address</Text>
              <Text style={styles.detailValue}>{application.email}</Text>
            </View>
            <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons name="card-outline" size={22} color={COLORS.primary} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Aadhaar Number</Text>
              <Text style={styles.detailValue}>{getMaskedAadhaar(application.aadhaar)}</Text>
            </View>
            <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={22} color={COLORS.primary} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Permanent Address</Text>
              <Text style={styles.detailValue}>
                {application.permanentAddressLine1}, {application.permanentCity},{' '}
                {application.permanentState} - {application.permanentPincode}
              </Text>
            </View>
            <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
          </View>
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.success} />
          <Text style={styles.infoText}>
            Verification method used: {application.kycMethod === 'pan' ? 'PAN' : 'DigiLocker'}.
            Continue to capture the applicant&apos;s live selfie.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={() => router.push('/live-photo-verification')}
          activeOpacity={0.85}
        >
          <Text style={styles.submitButtonText}>Continue to Live Selfie</Text>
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
  content: {
    padding: 24,
    paddingTop: 56,
  },
  successContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  successCircle: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  detailsCard: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 18,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray200,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.successLight,
    padding: 16,
    borderRadius: 14,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 36,
  },
  submitButton: {
    backgroundColor: COLORS.success,
    borderRadius: 12,
    paddingVertical: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitButtonText: {
    color: COLORS.textWhite,
    fontSize: 17,
    fontWeight: '700',
  },
});


