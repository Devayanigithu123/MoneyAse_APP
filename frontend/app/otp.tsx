import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { getApplicationData, updateApplicationData } from '@/src/store/applicationStore';
import { sendOtp, verifyOtp } from '@/src/services/backendApi';
import { validateOtp } from '@/src/utils/validation';

const journeyLogo = require('../assets/images/logoDashboard.png');
const DUMMY_OTP = '12121';

export default function OTPScreen() {
  const router = useRouter();
  const { showModal, showToast } = useFeedback();
  const application = getApplicationData();
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [otp, setOtp] = useState(['', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (timer <= 0) {
      return;
    }

    const interval = setInterval(() => {
      setTimer((current) => current - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const otpValue = useMemo(() => otp.join(''), [otp]);

  const handleOtpChange = (value: string, index: number) => {
    const next = value.replace(/\D/g, '').slice(-1);
    const updated = [...otp];
    updated[index] = next;
    setOtp(updated);

    if (next && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const error = validateOtp(otpValue);

    if (error) {
      showModal('Check OTP', error);
      return;
    }

    try {
      setIsSubmitting(true);

      if (otpValue !== DUMMY_OTP) {
        showModal('Check OTP', `Enter dummy OTP ${DUMMY_OTP} to continue.`);
        return;
      }

      await verifyOtp({ mobile: application.mobile, otp: otpValue });
      updateApplicationData({
        phoneVerified: true,
        otpLastSentAt: new Date().toISOString(),
      });
      showToast('Mobile number verified successfully.', 'success');
      router.replace('/dashboard');
    } catch (requestError) {
      showModal(
        'OTP verification failed',
        requestError instanceof Error
          ? requestError.message
          : 'Unable to verify OTP. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) {
      return;
    }

    try {
      setIsSubmitting(true);
      try {
        await sendOtp(application.mobile);
      } catch (requestError) {
        console.warn('Resend OTP API failed, continuing with dummy OTP:', requestError);
      }

      setTimer(30);
      setOtp(['', '', '', '', '']);
      updateApplicationData({ otpLastSentAt: new Date().toISOString() });
      showToast(`Use dummy OTP ${DUMMY_OTP} to continue.`, 'info');
      inputRefs.current[0]?.focus();
    } catch (requestError) {
      showModal(
        'OTP resend failed',
        requestError instanceof Error
          ? requestError.message
          : 'Unable to resend OTP. Please try again.'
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

      <View style={styles.heroIcon}>
        <Ionicons name="chatbubble-ellipses-outline" size={34} color={COLORS.primary} />
      </View>

      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.subtitle}>
        Enter the 5-digit code sent to <Text style={styles.phoneText}>{application.mobile ? `+91 ${application.mobile}` : 'your mobile number'}</Text>
      </Text>

      <View style={styles.otpRow}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => {
              inputRefs.current[index] = ref;
            }}
            style={[styles.otpInput, digit ? styles.otpInputFilled : null]}
            maxLength={1}
            keyboardType="number-pad"
            value={digit}
            onChangeText={(value) => handleOtpChange(value, index)}
            onKeyPress={(event) => {
              if (event.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
                inputRefs.current[index - 1]?.focus();
              }
            }}
            autoFocus={index === 0}
          />
        ))}
      </View>

      <View style={styles.timerRow}>
        <Text style={styles.timerText}>
          {timer > 0 ? `Resend OTP in 00:${timer < 10 ? `0${timer}` : timer}` : 'Didn’t get the code?'}
        </Text>
        <TouchableOpacity onPress={handleResend} disabled={timer > 0}>
          <Text style={[styles.resendText, timer > 0 ? styles.resendDisabled : null]}>Resend</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.success} />
        <Text style={styles.infoText}>
          Use dummy OTP {DUMMY_OTP} to continue.
        </Text>
      </View>

      <View style={styles.footer}>
        <AppButton
          label="Verify & Continue"
          icon="arrow-forward"
          onPress={handleVerify}
          disabled={otpValue.length !== 5}
          loading={isSubmitting}
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: 10,
    marginBottom: 16,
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
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: COLORS.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 18,
  },
  phoneText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  otpInput: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    backgroundColor: COLORS.backgroundGray,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  otpInputFilled: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceTint,
  },
  timerRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timerText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  resendText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  resendDisabled: {
    color: COLORS.textLight,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.successLight,
    borderRadius: 16,
    padding: 12,
    marginTop: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 16,
  },
});
