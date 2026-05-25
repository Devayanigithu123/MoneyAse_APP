import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import {
  getApplicationData,
  getApplicantFullName,
  updateApplicationData,
} from '@/src/store/applicationStore';
import { verifyPan } from '@/src/services/backendApi';
import { getShadowStyle } from '@/src/utils/shadows';
import { validatePan } from '@/src/utils/validation';

export default function PANVerificationScreen() {
  const router = useRouter();
  const { showModal, showToast } = useFeedback();
  const application = getApplicationData();
  const [panNumber, setPanNumber] = useState('');
  const [name, setName] = useState(getApplicantFullName());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationState, setVerificationState] = useState<'idle' | 'verified' | 'failed'>('idle');
  const [verificationMessage, setVerificationMessage] = useState('');

  React.useEffect(() => {
    setPanNumber(application.panNumber || '');
    const fullName = getApplicantFullName() || application.firstName || '';
    setName(fullName.toUpperCase());
  }, [application.firstName, application.panNumber]);

  const handleVerify = async () => {
    const panError = validatePan(panNumber);

    if (panError) {
      showModal('Check PAN details', panError);
      return;
    }

    if (!name.trim()) {
      showModal('Check PAN details', 'Enter the full name as per PAN.');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await verifyPan({ panNumber, name: name.toUpperCase() });
      const verified = Boolean(
        response &&
          typeof response === 'object' &&
          'success' in response &&
          (response as { success?: unknown }).success === true
      );

      const [firstName = '', ...rest] = name.trim().split(/\s+/);
      updateApplicationData({
        firstName,
        lastName: rest.join(' '),
        panNumber,
        kycMethod: 'pan',
      });

      if (verified) {
        setVerificationState('verified');
        setVerificationMessage('PAN verified successfully.');
        showToast('PAN verified successfully.', 'success');
      } else {
        setVerificationState('failed');
        setVerificationMessage('PAN verification failed.');
        showToast('PAN verification failed.', 'warning');
      }
    } catch (requestError) {
      setVerificationState('failed');
      setVerificationMessage(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to verify PAN. Please try again.'
      );
      showModal(
        'PAN verification failed',
        requestError instanceof Error
          ? requestError.message
          : 'Unable to verify PAN. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatPAN = (text: string) => {
    const cleaned = text.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    setPanNumber(cleaned.slice(0, 10));
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="card" size={48} color="#3B82F6" />
          </View>
        </View>

        <Text style={styles.title}>Verify PAN Card</Text>
        <Text style={styles.subtitle}>
          Enter your PAN details for verification
        </Text>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>PAN Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter PAN number (e.g., ABCDE1234F)"
              placeholderTextColor={COLORS.textLight}
              value={panNumber}
              onChangeText={formatPAN}
              autoCapitalize="characters"
              maxLength={10}
              autoFocus
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Full Name (as per PAN)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter full name"
              placeholderTextColor={COLORS.textLight}
              value={name}
              onChangeText={(value) => setName(value.toUpperCase())}
              autoCapitalize="words"
            />
          </View>
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color={COLORS.info} />
          <Text style={styles.infoText}>
            Your PAN details will be verified with government records
          </Text>
        </View>

        {verificationState !== 'idle' ? (
          <View
            style={[
              styles.resultBox,
              verificationState === 'verified' ? styles.resultBoxSuccess : styles.resultBoxFailure,
            ]}
          >
            <Ionicons
              name={verificationState === 'verified' ? 'checkmark-circle' : 'close-circle'}
              size={22}
              color={verificationState === 'verified' ? COLORS.success : COLORS.error}
            />
            <Text
              style={[
                styles.resultText,
                verificationState === 'verified' ? styles.resultTextSuccess : styles.resultTextFailure,
              ]}
            >
              {verificationMessage}
            </Text>
          </View>
        ) : null}

        <View style={styles.spacer} />

        <TouchableOpacity
          style={[
            styles.verifyButton,
            (panNumber.length !== 10 || name.length === 0) && styles.verifyButtonDisabled,
          ]}
          onPress={handleVerify}
          disabled={panNumber.length !== 10 || name.length === 0 || isSubmitting}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.verifyButtonText,
              (panNumber.length !== 10 || name.length === 0) && styles.verifyButtonTextDisabled,
            ]}
          >
            {isSubmitting ? 'Verifying...' : 'Verify PAN'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    padding: 24,
    paddingTop: 60,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginBottom: 32,
  },
  form: {
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  input: {
    height: 56,
    backgroundColor: COLORS.backgroundGray,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 12,
    paddingHorizontal: 20,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.infoLight,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  resultBox: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
  },
  resultBoxSuccess: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.success,
  },
  resultBoxFailure: {
    backgroundColor: COLORS.errorLight,
    borderColor: COLORS.error,
  },
  resultText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  resultTextSuccess: {
    color: COLORS.success,
  },
  resultTextFailure: {
    color: COLORS.error,
  },
  spacer: {
    flex: 1,
  },
  verifyButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    ...getShadowStyle({ opacity: 0.18, radius: 10, y: 5, blur: 12 }),
  },
  verifyButtonDisabled: {
    backgroundColor: COLORS.gray300,
  },
  verifyButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textWhite,
  },
  verifyButtonTextDisabled: {
    color: COLORS.textLight,
  },
});
