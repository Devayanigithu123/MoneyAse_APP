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
import { updateApplicationData } from '@/src/store/applicationStore';
import { getShadowStyle } from '@/src/utils/shadows';
import { validateAadhaar } from '@/src/utils/validation';

export default function DigilockerLoginScreen() {
  const router = useRouter();
  const { showModal, showToast } = useFeedback();
  const [aadhaarNumber, setAadhaarNumber] = useState('');

  const handleContinue = () => {
    const error = validateAadhaar(aadhaarNumber);

    if (error) {
      showModal('Check Aadhaar number', error);
      return;
    }

    updateApplicationData({
      aadhaar: aadhaarNumber,
      kycMethod: 'digilocker',
      digilockerVerified: false,
    });
    showToast('DigiLocker OTP sent for Aadhaar verification.', 'success');
    router.push('/aadhaar-otp');
  };

  const formatAadhaar = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    setAadhaarNumber(cleaned.slice(0, 12));
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* DigiLocker Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="file-tray-full" size={48} color={COLORS.primary} />
          </View>
          <Text style={styles.logoText}>DigiLocker</Text>
        </View>

        <Text style={styles.title}>Sign In</Text>
        <Text style={styles.subtitle}>
          Enter your Aadhaar number to access DigiLocker
        </Text>

        {/* Aadhaar Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Aadhaar Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter 12-digit Aadhaar number"
            placeholderTextColor={COLORS.textLight}
            keyboardType="number-pad"
            maxLength={12}
            value={aadhaarNumber}
            onChangeText={formatAadhaar}
            autoFocus
          />
        </View>

        {/* Info */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color={COLORS.info} />
          <Text style={styles.infoText}>
            Your Aadhaar details will be securely fetched from DigiLocker
          </Text>
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Continue Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            aadhaarNumber.length !== 12 && styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}
          disabled={aadhaarNumber.length !== 12}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.continueButtonText,
              aadhaarNumber.length !== 12 && styles.continueButtonTextDisabled,
            ]}
          >
            Send OTP
          </Text>
        </TouchableOpacity>

        {/* Footer */}
        <Text style={styles.footerText}>
          Don&apos;t have DigiLocker?{' '}
          <Text style={styles.footerLink}>Sign Up</Text>
        </Text>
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
    width: '100%',
  },
  header: {
    marginBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginBottom: 32,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 24,
    width: '100%',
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
    paddingHorizontal: 16,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
    width: '100%',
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
  spacer: {
    flex: 1,
  },
  continueButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    ...getShadowStyle({ opacity: 0.18, radius: 10, y: 5, blur: 12 }),
  },
  continueButtonDisabled: {
    backgroundColor: COLORS.gray300,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textWhite,
  },
  continueButtonTextDisabled: {
    color: COLORS.textLight,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  footerLink: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
