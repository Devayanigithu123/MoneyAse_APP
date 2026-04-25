import React, { useMemo, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { AppButton } from '@/src/components/common/AppButton';
import { AppScreen } from '@/src/components/layout/AppScreen';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { updateApplicationData } from '@/src/store/applicationStore';
import { sendOtp, shouldUseBackend } from '@/src/services/backendApi';
import { digitsOnly, validatePhone } from '@/src/utils/validation';

const journeyLogo = require('../assets/images/logoDashboard.png');

export default function PhoneScreen() {
  const router = useRouter();
  const { showModal, showToast } = useFeedback();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isValid = useMemo(() => /^\d{10}$/.test(phoneNumber), [phoneNumber]);

  const handleContinue = async () => {
    const error = validatePhone(phoneNumber);

    if (error) {
      showModal('Check mobile number', error);
      return;
    }

    try {
      setIsSubmitting(true);
      await sendOtp(phoneNumber);

      updateApplicationData({
        mobile: phoneNumber,
        otpLastSentAt: new Date().toISOString(),
      });
      showToast('OTP sent to your mobile number.', 'success');
      router.push('/otp');
    } catch (requestError) {
      showModal(
        'OTP request failed',
        requestError instanceof Error
          ? requestError.message
          : 'Unable to send OTP. Please check the backend URL and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppScreen contentStyle={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Image source={journeyLogo} style={styles.logo} resizeMode="contain" />
      </View>

      <View style={styles.heroCopy}>
        <Text style={styles.heroLabel}>Secure sign in</Text>
        <Text style={styles.heroTitle}>Enter your mobile number</Text>
        <Text style={styles.heroSubtitle}>
          OTP verification keeps your loan activity and reminders connected to one secure account.
        </Text>
      </View>

      <View style={styles.formCard}>
        <View style={styles.infoRow}>
          <Ionicons name="flash-outline" size={18} color={COLORS.primary} />
          <Text style={styles.infoText}>Fast OTP login with safer session handling</Text>
        </View>

        <Text style={styles.label}>Mobile number</Text>
        <View style={styles.inputShell}>
          <View style={styles.countryCode}>
            <Text style={styles.countryCodeText}>+91</Text>
          </View>
          <TextInput
            style={styles.input}
            placeholder="Enter 10-digit mobile number"
            placeholderTextColor={COLORS.textLight}
            keyboardType="phone-pad"
            maxLength={10}
            value={phoneNumber}
            onChangeText={(value) => setPhoneNumber(digitsOnly(value, 10))}
            autoFocus
          />
        </View>

        <View style={styles.benefits}>
          {[
            'Repayments and alerts stay linked.',
            'Your progress resumes cleanly.',
          ].map((item) => (
            <View key={item} style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              <Text style={styles.benefitText}>{item}</Text>
            </View>
          ))}
        </View>

        <AppButton
          label="Send OTP"
          icon="arrow-forward"
          onPress={handleContinue}
          disabled={!isValid}
          loading={isSubmitting}
        />

        {!shouldUseBackend() ? (
          <Text style={styles.demoModeText}>
            Demo mode: add EXPO_PUBLIC_API_BASE_URL in .env to call the backend.
          </Text>
        ) : null}

        <Text style={styles.termsText}>
          By continuing, you agree to our <Text style={styles.termsLink}>Terms &amp; Conditions</Text> and <Text style={styles.termsLink}>Privacy Policy</Text>.
        </Text>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 16,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  logo: {
    width: 156,
    height: 40,
  },
  heroCopy: {
    gap: 6,
    marginBottom: 14,
  },
  heroLabel: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {
    color: COLORS.textPrimary,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  formCard: {
    marginTop: 4,
    borderRadius: 22,
    padding: 16,
    backgroundColor: COLORS.backgroundGray,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    gap: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.infoLight,
    borderRadius: 14,
    padding: 12,
  },
  infoText: {
    flex: 1,
    color: COLORS.textSecondary,
    lineHeight: 18,
    fontSize: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  inputShell: {
    flexDirection: 'row',
    gap: 12,
  },
  countryCode: {
    width: 72,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceTint,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryCodeText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  input: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceTint,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    paddingHorizontal: 18,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  benefits: {
    gap: 8,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  benefitText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  termsText: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
  termsLink: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  demoModeText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
});
