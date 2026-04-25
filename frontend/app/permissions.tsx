import React, { useMemo, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { AppButton } from '@/src/components/common/AppButton';
import { AppScreen } from '@/src/components/layout/AppScreen';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { requestAppNotificationPermission } from '@/src/services/notifications';
import { updateApplicationData } from '@/src/store/applicationStore';

const PERMISSIONS = [
  {
    key: 'phone',
    icon: 'call',
    title: 'Phone',
    description: 'Verify the user identity through OTP login.',
  },
  {
    key: 'sms',
    icon: 'chatbox',
    title: 'SMS',
    description: 'Speed up OTP entry and keep the stepper flow quick.',
  },
  {
    key: 'camera',
    icon: 'camera',
    title: 'Camera',
    description: 'Required for live selfie verification during KYC.',
  },
  {
    key: 'notifications',
    icon: 'notifications',
    title: 'Notifications',
    description: 'Repayment reminders, disbursal updates, and support nudges.',
  },
] as const;

type PermissionKey = (typeof PERMISSIONS)[number]['key'];

const journeyLogo = require('../assets/images/logoDashboard.png');

export default function PermissionsScreen() {
  const router = useRouter();
  const { showToast } = useFeedback();
  const [selectedPermissions, setSelectedPermissions] = useState<PermissionKey[]>([
    'phone',
    'sms',
    'camera',
    'notifications',
  ]);

  const selectedCount = useMemo(() => selectedPermissions.length, [selectedPermissions]);

  const togglePermission = (key: PermissionKey) => {
    setSelectedPermissions((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key]
    );
  };

  const handleContinue = async () => {
    const wantsNotifications = selectedPermissions.includes('notifications');
    let notificationOptIn = false;

    if (wantsNotifications) {
      const result = await requestAppNotificationPermission();
      notificationOptIn = result.granted;

      showToast(
        result.granted
          ? 'Notifications enabled for repayment updates.'
          : result.reason ?? 'Notifications are available on supported device builds.',
        result.granted ? 'success' : 'warning'
      );
    }

    updateApplicationData({ notificationOptIn });
    router.push('/phone');
  };

  return (
    <AppScreen contentStyle={styles.container}>
      <View style={styles.header}>
        <Image source={journeyLogo} style={styles.logo} resizeMode="contain" />
      </View>

      <View style={styles.iconCircle}>
        <Ionicons name="shield-checkmark" size={28} color={COLORS.primary} />
      </View>
      <Text style={styles.title}>Review app permissions</Text>
      <Text style={styles.subtitle}>Choose the essentials for a smooth onboarding flow.</Text>

      <View style={styles.summaryPill}>
        <Text style={styles.summaryText}>
          Selected {selectedCount} of {PERMISSIONS.length}
        </Text>
      </View>

      <View style={styles.grid}>
        {PERMISSIONS.map((permission) => {
          const selected = selectedPermissions.includes(permission.key);

          return (
            <TouchableOpacity
              key={permission.key}
              style={[styles.permissionCard, selected ? styles.permissionCardSelected : null]}
              activeOpacity={0.88}
              onPress={() => togglePermission(permission.key)}
            >
              <View style={styles.cardTopRow}>
                <View style={[styles.permissionIcon, selected ? styles.permissionIconSelected : null]}>
                  <Ionicons
                    name={permission.icon as keyof typeof Ionicons.glyphMap}
                    size={18}
                    color={selected ? COLORS.textWhite : COLORS.primary}
                  />
                </View>
                <View style={[styles.checkCircle, selected ? styles.checkCircleSelected : null]}>
                  {selected ? <Ionicons name="checkmark" size={12} color={COLORS.textWhite} /> : null}
                </View>
              </View>
              <Text style={styles.permissionTitle}>{permission.title}</Text>
              <Text style={styles.permissionDescription}>{permission.description}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.infoBox}>
        <Ionicons name="information-circle-outline" size={18} color={COLORS.info} />
        <Text style={styles.infoText}>
          Notifications are requested only if this option stays enabled.
        </Text>
      </View>

      <View style={styles.footer}>
        <AppButton label="Continue" icon="arrow-forward" onPress={handleContinue} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: COLORS.background,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  logo: {
    width: 156,
    height: 40,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: COLORS.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  summaryPill: {
    alignSelf: 'center',
    backgroundColor: COLORS.surfaceTint,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 10,
  },
  summaryText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  permissionCard: {
    width: '48%',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.backgroundGray,
    padding: 12,
    minHeight: 128,
  },
  permissionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceTint,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  permissionIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionIconSelected: {
    backgroundColor: COLORS.primary,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.backgroundGray,
  },
  checkCircleSelected: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.success,
  },
  permissionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  permissionDescription: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 15,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.warningLight,
    borderRadius: 16,
    padding: 10,
    marginTop: 10,
  },
  infoText: {
    flex: 1,
    color: COLORS.textSecondary,
    lineHeight: 16,
    fontSize: 11,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 12,
  },
});
