import React from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';import { initDigilocker, verifyPan, fetchApplicantStatus } from '@/src/services/backendApi';
import { apiEndpoints, buildAbsoluteApiUrl } from '@/src/services/apiConfig';
import {
  getApplicationData,
  updateApplicationData,
} from '@/src/store/applicationStore';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';

type VerificationState = 'idle' | 'verifying' | 'success' | 'failed';

function isHttpUrl(value: string) {
  try {
    const parsed = new URL(value);

    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function readSuccessFlag(payload: unknown) {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  const root = payload as Record<string, unknown>;
  const nested =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root.result && typeof root.result === 'object'
        ? (root.result as Record<string, unknown>)
        : root.payload && typeof root.payload === 'object'
          ? (root.payload as Record<string, unknown>)
          : null;

  return root.success === true || nested?.success === true;
}

function readRedirectUrl(payload: unknown) {
  const visited = new Set<object>();

  const inspect = (value: unknown, depth = 0): string | null => {
    if (depth > 4 || value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();

      if (!trimmed || trimmed.toLowerCase() === 'undefined' || trimmed.toLowerCase() === 'null') {
        return null;
      }

      return isHttpUrl(trimmed) ? trimmed : null;
    }

    if (typeof value !== 'object') {
      return null;
    }

    const objectValue = value as object;

    if (visited.has(objectValue)) {
      return null;
    }

    visited.add(objectValue);

    if (Array.isArray(value)) {
      for (const item of value) {
        const match = inspect(item, depth + 1);

        if (match) {
          return match;
        }
      }

      return null;
    }

    const record = value as Record<string, unknown>;
    const prioritizedKeys = [
      'redirectUrl',
      'redirectURL',
      'redirectUri',
      'redirect_uri',
      'url',
      'link',
      'sessionUrl',
      'session_url',
      'data',
      'result',
      'payload',
      'response',
      'body',
      'message',
    ];

    for (const key of prioritizedKeys) {
      const match = inspect(record[key], depth + 1);

      if (match) {
        return match;
      }
    }

    for (const candidate of Object.values(record)) {
      const match = inspect(candidate, depth + 1);

      if (match) {
        return match;
      }
    }

    return null;
  };

  return inspect(payload);
}

function asRecord(value: unknown) {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

function findValue(source: unknown, keys: string[]) {
  const root = asRecord(source);

  if (!root) {
    return undefined;
  }

  const nestedSources = [
    root,
    asRecord(root.data),
    asRecord(root.result),
    asRecord(root.payload),
    asRecord(root.applicant),
  ].filter((item): item is Record<string, unknown> => Boolean(item));

  for (const candidate of nestedSources) {
    for (const key of keys) {
      const value = candidate[key];

      if (value !== undefined && value !== null && value !== '') {
        return value;
      }
    }
  }

  return undefined;
}

function readString(source: unknown, keys: string[]) {
  const value = findValue(source, keys);

  if (typeof value === 'string') {
    return value.trim();
  }

  if (typeof value === 'number') {
    return String(value);
  }

  return '';
}

function isCompletedValue(value: unknown) {
  if (value === true) {
    return true;
  }

  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim().toLowerCase();

  return ['success', 'successful', 'verified', 'completed', 'complete', 'done', 'approved'].some(
    (item) => normalized.includes(item)
  );
}

function readDigilockerVerification(payload: unknown) {
  const aadhaar = readString(payload, ['aadhaarNumber', 'aadharNumber', 'aadhaar', 'aadhar']);
  const statusValue = findValue(payload, [
    'digilockerStatus',
    'digiLockerStatus',
    'kycStatus',
    'documentStatus',
    'verificationStatus',
    'status',
    'message',
  ]);
  const successValue = findValue(payload, ['success', 'verified', 'isVerified', 'kycVerified']);
  const isVerified =
    aadhaar.length >= 4 ||
    isCompletedValue(statusValue) ||
    isCompletedValue(successValue);

  return {
    isVerified,
    aadhaar,
    firstName: readString(payload, ['firstName', 'first_name']),
    lastName: readString(payload, ['lastName', 'last_name']),
    email: readString(payload, ['emailId', 'email']),
    mobile: readString(payload, ['contactNo', 'mobile', 'phoneNumber']),
  };
}

export default function KYCSelectionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ status?: string; digilockerStatus?: string }>();
  const { showModal } = useFeedback();
  const [panVerificationState, setPanVerificationState] = React.useState<VerificationState>('idle');
  const [digilockerState, setDigilockerState] = React.useState<VerificationState>(
    getApplicationData().digilockerVerified ? 'success' : 'idle'
  );
  const digilockerCallbackSignal = `${params.status ?? ''} ${params.digilockerStatus ?? ''}`.toLowerCase();
  const hasDigilockerSuccessSignal =
    digilockerCallbackSignal.includes('success') ||
    digilockerCallbackSignal.includes('verified') ||
    digilockerCallbackSignal.includes('complete') ||
    digilockerCallbackSignal.includes('done');

  const syncDigilockerVerification = React.useCallback(async () => {
    const application = getApplicationData();

    if (application.digilockerVerified) {
      setDigilockerState('success');
      return;
    }

    if (!hasDigilockerSuccessSignal) {
      return;
    }

    try {
      const response = await fetchApplicantStatus();
      const verification = readDigilockerVerification(response);
      const aadhaarFromResponse = verification.aadhaar.replace(/\D/g, '').slice(0, 12);

      if (!verification.isVerified) {
        return;
      }

      updateApplicationData({
        kycMethod: 'digilocker',
        digilockerVerified: true,
        digilockerRedirectUrl: application.digilockerRedirectUrl,
        ...(aadhaarFromResponse ? { aadhaar: aadhaarFromResponse } : {}),
        ...(verification.firstName ? { firstName: verification.firstName } : {}),
        ...(verification.lastName ? { lastName: verification.lastName } : {}),
        ...(verification.email ? { email: verification.email } : {}),
        ...(verification.mobile ? { mobile: verification.mobile.replace(/\D/g, '').slice(-10) } : {}),
      });
      setDigilockerState('success');
    } catch {
      if (getApplicationData().digilockerVerified) {
        setDigilockerState('success');
      }
    }
  }, [hasDigilockerSuccessSignal]);

  useFocusEffect(
    React.useCallback(() => {
      setDigilockerState(getApplicationData().digilockerVerified ? 'success' : 'idle');
      void syncDigilockerVerification();
    }, [syncDigilockerVerification])
  );

  const handleDigilocker = async () => {
    if (digilockerState === 'verifying' || digilockerState === 'success') {
      return;
    }

    try {
      setDigilockerState('verifying');
      const callbackUrl = buildAbsoluteApiUrl(apiEndpoints.digilockerCallback);
      const response = await initDigilocker({ callbackUrl });
      const redirectUrl = readRedirectUrl(response);

      if (!redirectUrl) {
        throw new Error('DigiLocker redirect URL was not received. Please try again.');
      }

      updateApplicationData({
        kycMethod: 'digilocker',
        digilockerVerified: false,
        digilockerRedirectUrl: redirectUrl,
      });
      router.push({
        pathname: '/digilocker-webview',
        params: { redirectUrl },
      });
    } catch (error) {
      setDigilockerState('failed');
      showModal(
        'DigiLocker failed',
        error instanceof Error
          ? error.message
          : 'Unable to start DigiLocker verification. Please try again.'
      );
    }
  };

  const handlePAN = async () => {
    if (panVerificationState === 'verifying') {
      return;
    }

    try {
      setPanVerificationState('verifying');
      const response = await verifyPan();
      const isVerified = readSuccessFlag(response);

      setPanVerificationState(isVerified ? 'success' : 'failed');

      if (isVerified) {
        updateApplicationData({ kycMethod: 'pan', digilockerVerified: false });
      }
    } catch {
      setPanVerificationState('failed');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>KYC Verification</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '66%' }]} />
          </View>
          <Text style={styles.progressText}>Step 2 of 4</Text>
        </View>

        {/* Alert Badge */}
        <View style={styles.alertBadge}>
          <Ionicons name="alert-circle" size={24} color="#F59E0B" />
          <Text style={styles.alertText}>KYC Required</Text>
        </View>

        <Text style={styles.title}>Complete Your Verification</Text>
        <Text style={styles.subtitle}>
          Choose your preferred method to verify your identity
        </Text>

        {/* Digilocker Option */}
        <TouchableOpacity
          style={[
            styles.optionCard,
            digilockerState === 'failed' ? styles.optionCardFailed : null,
          ]}
          onPress={handleDigilocker}
          disabled={digilockerState === 'verifying'}
          activeOpacity={0.7}
        >
          <View style={styles.optionIcon}>
            <Ionicons name="shield-checkmark" size={40} color="#10B981" />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Verify with Digilocker</Text>
            <Text style={styles.optionDescription}>
              {digilockerState === 'verifying'
                ? 'Preparing secure DigiLocker session'
                : digilockerState === 'success'
                  ? 'DigiLocker verification completed'
                  : 'Quick and secure verification using Aadhaar'}
            </Text>
          </View>
          {digilockerState === 'verifying' ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : digilockerState === 'success' ? (
            <Ionicons name="checkmark-circle" size={28} color={COLORS.success} />
          ) : (
            <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* PAN Option */}
        <TouchableOpacity
          style={[
            styles.optionCard,
            panVerificationState === 'success' ? styles.optionCardSuccess : null,
            panVerificationState === 'failed' ? styles.optionCardFailed : null,
          ]}
          onPress={handlePAN}
          disabled={panVerificationState === 'verifying'}
          activeOpacity={0.7}
        >
          <View style={[styles.optionIcon, { backgroundColor: '#DBEAFE' }]}>
            <Ionicons name="card" size={40} color="#3B82F6" />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Verify with PAN</Text>
            <Text style={styles.optionDescription}>
              Verify using your PAN card details
            </Text>
          </View>
          <View style={styles.statusIcon}>
            {panVerificationState === 'verifying' ? (
              <ActivityIndicator color={COLORS.primary} />
            ) : panVerificationState === 'success' ? (
              <Ionicons name="checkmark-circle" size={28} color={COLORS.success} />
            ) : panVerificationState === 'failed' ? (
              <Ionicons name="close-circle" size={28} color={COLORS.error} />
            ) : (
              <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
            )}
          </View>
        </TouchableOpacity>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Ionicons name="lock-closed" size={20} color={COLORS.success} />
          <Text style={styles.infoText}>
            Your data is secure and encrypted. We follow RBI guidelines for KYC.
          </Text>
        </View>

        {panVerificationState === 'success' || digilockerState === 'success' ? (
          <TouchableOpacity
            style={styles.proceedButton}
            onPress={() => router.push('/live-photo-verification')}
            activeOpacity={0.85}
          >
            <Text style={styles.proceedButtonText}>Proceed</Text>
            <Ionicons name="arrow-forward" size={18} color={COLORS.textWhite} />
          </TouchableOpacity>
        ) : null}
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
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 16,
  },
  progressContainer: {
    marginBottom: 12,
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
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 14,
    gap: 8,
  },
  alertText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F59E0B',
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  optionCardSuccess: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.successLight,
  },
  optionCardFailed: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorLight,
  },
  optionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionContent: {
    flex: 1,
    paddingRight: 8,
  },
  optionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
    flexShrink: 1,
  },
  optionDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
    flexShrink: 1,
  },
  statusIcon: {
    width: 30,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.gray200,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    padding: 12,
    borderRadius: 12,
    gap: 12,
    marginTop: 4,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  proceedButton: {
    marginTop: 14,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  proceedButtonText: {
    color: COLORS.textWhite,
    fontSize: 16,
    fontWeight: '700',
  },
});
