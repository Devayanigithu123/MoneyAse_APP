import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
}
 from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { AppCard } from '@/src/components/common/AppCard';
import { AppHeader } from '@/src/components/common/AppHeader';
import { AppScreen } from '@/src/components/layout/AppScreen';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { useUserProfile } from '@/src/hooks/useAppData';
import { formatInitials } from '@/src/utils/formatters';

export default function AccountDetailsScreen() {
  const router = useRouter();
  const { showModal } = useFeedback();
  const { data, isLoading } = useUserProfile();

  if (isLoading || !data) {
    return (
      <AppScreen contentStyle={styles.loadingState}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading account details...</Text>
      </AppScreen>
    );
  }

  const details = [
    { label: 'Full Name', value: data.name, icon: 'person-outline' },
    { label: 'Mobile Number', value: data.phone, icon: 'call-outline' },
    { label: 'Email Address', value: data.email, icon: 'mail-outline' },
    { label: 'PAN Number', value: data.pan, icon: 'card-outline' },
    { label: 'Aadhaar Number', value: data.aadhaar, icon: 'shield-checkmark-outline' },
    { label: 'Address', value: data.address, icon: 'location-outline' },
  ];

  const accountActions = [
    {
      label: 'Settings',
      icon: 'settings-outline',
      title: 'Settings',
      message: 'A dedicated settings screen can be added next with profile, privacy, and notification preferences.',
    },
    {
      label: 'Contact Us',
      icon: 'call-outline',
      title: 'Contact Us',
      message: 'Support: +91 9980803322\nEmail: support@moneyase.com',
    },
    {
      label: 'Rate on Google Play',
      icon: 'star-outline',
      title: 'Rate Us',
      message: 'Store redirection can be connected here when the release workflow is ready.',
    },
    {
      label: 'About Us',
      icon: 'information-circle-outline',
      title: 'About Money Ease',
      message: 'Money Ease is focused on transparent loan journeys, verified KYC, and simpler repayment flows.',
    },
  ];

  return (
    <AppScreen scroll contentStyle={styles.container}>
      <AppHeader title="Account Details" />

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{formatInitials(data.name)}</Text>
        </View>
        <Text style={styles.profileName}>{data.name}</Text>
        <Text style={styles.profileSubtext}>Verified account information</Text>
      </View>

      <AppCard style={styles.detailsCard}>
        {details.map((item, index) => (
          <View key={item.label}>
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons
                  name={item.icon as keyof typeof Ionicons.glyphMap}
                  size={18}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>{item.label}</Text>
                <Text style={styles.detailValue}>{item.value}</Text>
              </View>
            </View>
            {index !== details.length - 1 ? <View style={styles.divider} /> : null}
          </View>
        ))}
      </AppCard>

      <AppCard>
        {accountActions.map((action, index) => (
          <View key={action.label}>
            <TouchableOpacity
              style={styles.actionRow}
              activeOpacity={0.88}
              onPress={() => showModal(action.title, action.message)}
            >
              <View style={styles.actionLeft}>
                <View style={styles.detailIcon}>
                  <Ionicons
                    name={action.icon as keyof typeof Ionicons.glyphMap}
                    size={18}
                    color={COLORS.primary}
                  />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
            {index !== accountActions.length - 1 ? <View style={styles.divider} /> : null}
          </View>
        ))}
      </AppCard>

      <TouchableOpacity style={styles.backLink} onPress={() => router.push('/dashboard')}>
        <Ionicons name="arrow-back" size={16} color={COLORS.primary} />
        <Text style={styles.backLinkText}>Back to dashboard</Text>
      </TouchableOpacity>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: COLORS.background,
    gap: 16,
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.background,
  },
  loadingText: {
    color: COLORS.textSecondary,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarText: {
    color: COLORS.textWhite,
    fontSize: 26,
    fontWeight: '800',
  },
  profileName: {
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 6,
  },
  profileSubtext: {
    color: COLORS.textSecondary,
  },
  detailsCard: {
    gap: 4,
  },
  detailRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  detailValue: {
    color: COLORS.textPrimary,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray200,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  actionLabel: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  backLink: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  backLinkText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
