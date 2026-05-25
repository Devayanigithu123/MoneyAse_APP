import React from 'react';
import {
  ActivityIndicator,
  AppState,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { getShadowStyle } from '@/src/utils/shadows';
import { fetchApplicantStatus } from '@/src/services/backendApi';
import { getApplicationData, updateApplicationData } from '@/src/store/applicationStore';
import { readDigilockerVerification } from '@/src/utils/digilockerStatus';

type VerificationState = 'checking' | 'waiting' | 'verified' | 'failed';

export default function DigilockerVerificationScreen() {
  const router = useRouter();
  const { showModal, showToast } = useFeedback();
  const params = useLocalSearchParams<{ redirectUrl?: string }>();
  const redirectUrl = typeof params.redirectUrl === 'string' ? params.redirectUrl : '';
  const initialApplication = getApplicationData();
  const initialAadhaar = initialApplication.digilockerVerified
    ? initialApplication.aadhaar.replace(/\D/g, '').slice(0, 12)
    : '';
  const [verifiedAadhaar, setVerifiedAadhaar] = React.useState(initialAadhaar);
  const [verificationState, setVerificationState] = React.useState<VerificationState>(
    initialApplication.digilockerVerified ? 'verified' : 'checking'
  );
  const [isChecking, setIsChecking] = React.useState(false);
  const isCheckingRef = React.useRef(false);
  const completionToastShownRef = React.useRef(initialApplication.digilockerVerified);

  const checkVerificationStatus = React.useCallback(async (showFailure = false) => {
    if (isCheckingRef.current) {
      return;
    }

    try {
      isCheckingRef.current = true;
      setIsChecking(true);
      const response = await fetchApplicantStatus();
      const verification = readDigilockerVerification(response);
      const aadhaarFromResponse = verification.aadhaar;

      if (verification.isVerified) {
        updateApplicationData({
          kycMethod: 'digilocker',
          digilockerVerified: true,
          ...(aadhaarFromResponse.length === 12 ? { aadhaar: aadhaarFromResponse } : {}),
          ...(verification.firstName ? { firstName: verification.firstName } : {}),
          ...(verification.lastName ? { lastName: verification.lastName } : {}),
          ...(verification.email ? { email: verification.email } : {}),
          ...(verification.mobile ? { mobile: verification.mobile.replace(/\D/g, '').slice(-10) } : {}),
        });
        setVerifiedAadhaar(aadhaarFromResponse || getApplicationData().aadhaar.replace(/\D/g, '').slice(0, 12));
        setVerificationState('verified');
        if (!completionToastShownRef.current) {
          completionToastShownRef.current = true;
          showToast('DigiLocker verification completed.', 'success');
        }
        return;
      }

      setVerificationState('waiting');

      if (showFailure) {
        showModal(
          'Verification pending',
          'DigiLocker has not confirmed Aadhaar details yet. Please wait a moment and check again.'
        );
      }
    } catch {
      const application = getApplicationData();
      const savedAadhaar = application.aadhaar.replace(/\D/g, '').slice(0, 12);

      if (application.digilockerVerified && savedAadhaar.length === 12) {
        setVerifiedAadhaar(savedAadhaar);
        setVerificationState('verified');
      } else {
        setVerificationState('failed');
      }

      if (showFailure) {
        showModal('Unable to check status', 'Please try again after returning from DigiLocker.');
      }
    } finally {
      isCheckingRef.current = false;
      setIsChecking(false);
    }
  }, [showModal, showToast]);

  useFocusEffect(
    React.useCallback(() => {
      checkVerificationStatus(false);
    }, [checkVerificationStatus])
  );

  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        checkVerificationStatus(false);
      }
    });

    return () => subscription.remove();
  }, [checkVerificationStatus]);

  React.useEffect(() => {
    if (verificationState !== 'verified') {
      return undefined;
    }

    const timer = setTimeout(() => {
      router.replace('/kyc-selection');
    }, 500);

    return () => clearTimeout(timer);
  }, [router, verificationState]);

  const reopenDigilocker = () => {
    if (!redirectUrl) {
      showModal('DigiLocker link missing', 'Please go back and start DigiLocker again.');
      return;
    }

    router.push({
      pathname: '/digilocker-webview',
      params: { redirectUrl },
    });
  };

  const isVerified = verificationState === 'verified';
  const hasAadhaar = verifiedAadhaar.length === 12;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>DigiLocker Verification</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '66%' }]} />
          </View>
          <Text style={styles.progressText}>Step 2 of 4</Text>
        </View>

        <View style={styles.statusPanel}>
          <View style={[styles.iconWrap, isVerified ? styles.iconWrapSuccess : null]}>
            {verificationState === 'checking' ? (
              <ActivityIndicator size="large" color={COLORS.primary} />
            ) : (
              <Ionicons
                name={isVerified ? 'checkmark-circle' : 'shield-checkmark'}
                size={44}
                color={isVerified ? COLORS.success : COLORS.primary}
              />
            )}
          </View>
          <Text style={styles.title}>
            {isVerified ? 'Verification done' : 'Verification in progress'}
          </Text>
          <Text style={styles.subtitle}>
            {isVerified
              ? 'Aadhaar details were fetched successfully from DigiLocker.'
              : 'Complete the DigiLocker steps in the secure window. This screen will update once Aadhaar is fetched.'}
          </Text>
        </View>

        <View style={styles.timeline}>
          <View style={styles.timelineRow}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            <Text style={styles.timelineText}>DigiLocker session initialized</Text>
          </View>
          <View style={styles.timelineRow}>
            <Ionicons
              name={hasAadhaar ? 'checkmark-circle' : 'time-outline'}
              size={20}
              color={hasAadhaar ? COLORS.success : COLORS.primary}
            />
            <Text style={styles.timelineText}>
              {hasAadhaar ? 'Aadhaar verification done' : 'Waiting for Aadhaar document authorization'}
            </Text>
          </View>
          <View style={styles.timelineRow}>
            <Ionicons
              name={isVerified ? 'checkmark-circle' : 'ellipse-outline'}
              size={20}
              color={isVerified ? COLORS.success : COLORS.textLight}
            />
            <Text style={styles.timelineText}>
              {isVerified ? 'Ready for verified KYC details' : 'Continue after verification is complete'}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          {isVerified ? (
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.replace('/kyc-selection')}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>View Verification Done</Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.textWhite} />
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity style={styles.primaryButton} onPress={reopenDigilocker} activeOpacity={0.85}>
                <Ionicons name="open-outline" size={18} color={COLORS.textWhite} />
                <Text style={styles.primaryButtonText}>Open DigiLocker</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => checkVerificationStatus(true)}
                disabled={isChecking}
                activeOpacity={0.85}
              >
                {isChecking ? <ActivityIndicator color={COLORS.primary} /> : null}
                <Text style={styles.secondaryButtonText}>
                  {isChecking ? 'Checking status...' : 'Check verification status'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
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
    paddingHorizontal: 18,
    paddingTop: 42,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  progressContainer: {
    marginBottom: 26,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  statusPanel: {
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 18,
    padding: 22,
    ...getShadowStyle({ opacity: 0.1, radius: 16, y: 8, blur: 18 }),
  },
  iconWrap: {
    width: 86,
    height: 86,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.successLight,
    marginBottom: 18,
  },
  iconWrapSuccess: {
    backgroundColor: COLORS.successLight,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  timeline: {
    marginTop: 18,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 14,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: COLORS.gray200,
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
    lineHeight: 20,
  },
  actions: {
    marginTop: 'auto',
    gap: 12,
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: COLORS.textWhite,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});
