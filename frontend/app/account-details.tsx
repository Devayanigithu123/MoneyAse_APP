import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { MOCK_USER } from '@/src/constants/mockData';

export default function AccountDetailsScreen() {
  const router = useRouter();

  const details = [
    { label: 'Full Name', value: MOCK_USER.name, icon: 'person-outline' },
    { label: 'Mobile Number', value: MOCK_USER.phone, icon: 'call-outline' },
    { label: 'Email Address', value: MOCK_USER.email, icon: 'mail-outline' },
    { label: 'PAN Number', value: MOCK_USER.pan, icon: 'card-outline' },
    { label: 'Aadhaar Number', value: MOCK_USER.aadhaar, icon: 'shield-checkmark-outline' },
    { label: 'Address', value: MOCK_USER.address, icon: 'location-outline' },
  ];

  const accountActions = [
    {
      label: 'Settings',
      icon: 'settings-outline',
      onPress: () => Alert.alert('Settings', 'Settings screen can be added here.'),
    },
    {
      label: 'Contact Us',
      icon: 'call-outline',
      onPress: () =>
        Alert.alert('Contact Us', 'Support: +91 9980803322\nEmail: support@moneyase.com'),
    },
    {
      label: 'Rate on Google Play',
      icon: 'star-outline',
      onPress: () =>
        Alert.alert('Rate Us', 'Redirect to Google Play Store rating page can be added here.'),
    },
    {
      label: 'About Us',
      icon: 'information-circle-outline',
      onPress: () =>
        Alert.alert(
          'About Us',
          'MoneyAse helps users with transparent loan journeys, quick disbursals, and simple repayment experiences.'
        ),
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {MOCK_USER.name
                  .split(' ')
                  .map((part) => part[0])
                  .join('')}
              </Text>
            </View>
            <Text style={styles.profileName}>{MOCK_USER.name}</Text>
            <Text style={styles.profileSubtext}>Verified account information</Text>
          </View>

          <View style={styles.detailsCard}>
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
          </View>

          <View style={styles.actionsCard}>
            {accountActions.map((action, index) => (
              <View key={action.label}>
                <TouchableOpacity
                  style={styles.actionRow}
                  onPress={action.onPress}
                  activeOpacity={0.85}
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
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={COLORS.textSecondary}
                  />
                </TouchableOpacity>
                {index !== accountActions.length - 1 ? <View style={styles.divider} /> : null}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 22,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 18,
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  profileSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  detailsCard: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 18,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
  },
  detailIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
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
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray200,
  },
  actionsCard: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
