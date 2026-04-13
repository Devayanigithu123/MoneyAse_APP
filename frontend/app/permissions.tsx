import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';

const PERMISSIONS = [
  {
    key: 'phone',
    icon: 'call',
    title: 'Phone',
    description: 'Verify your mobile number',
  },
  {
    key: 'sms',
    icon: 'chatbox',
    title: 'SMS',
    description: 'Auto-read OTPs quickly',
  },
  {
    key: 'location',
    icon: 'location',
    title: 'Location',
    description: 'Show nearby support',
  },
  {
    key: 'notifications',
    icon: 'notifications',
    title: 'Alerts',
    description: 'Loan and EMI updates',
  },
] as const;

type PermissionKey = (typeof PERMISSIONS)[number]['key'];

export default function PermissionsScreen() {
  const router = useRouter();
  const [selectedPermissions, setSelectedPermissions] = useState<PermissionKey[]>([
    'phone',
    'sms',
  ]);

  const selectedCount = useMemo(
    () => selectedPermissions.length,
    [selectedPermissions]
  );

  const togglePermission = (key: PermissionKey) => {
    setSelectedPermissions((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    );
  };

  const handleContinue = () => {
    router.push('/phone');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="shield-checkmark" size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Choose Permissions</Text>
          <Text style={styles.subtitle}>
            Select what you want to allow, then tap the button below.
          </Text>
        </View>

        <View style={styles.selectionSummary}>
          <Text style={styles.selectionSummaryText}>
            Selected {selectedCount} of {PERMISSIONS.length}
          </Text>
        </View>

        <View style={styles.grid}>
          {PERMISSIONS.map((permission) => {
            const isSelected = selectedPermissions.includes(permission.key);

            return (
              <TouchableOpacity
                key={permission.key}
                style={[
                  styles.permissionCard,
                  isSelected && styles.permissionCardSelected,
                ]}
                onPress={() => togglePermission(permission.key)}
                activeOpacity={0.85}
              >
                <View style={styles.cardTopRow}>
                  <View
                    style={[
                      styles.permissionIcon,
                      isSelected && styles.permissionIconSelected,
                    ]}
                  >
                    <Ionicons
                      name={permission.icon as keyof typeof Ionicons.glyphMap}
                      size={18}
                      color={isSelected ? COLORS.textWhite : COLORS.primary}
                    />
                  </View>

                  <View
                    style={[
                      styles.checkCircle,
                      isSelected && styles.checkCircleSelected,
                    ]}
                  >
                    {isSelected ? (
                      <Ionicons name="checkmark" size={12} color={COLORS.textWhite} />
                    ) : null}
                  </View>
                </View>

                <Text style={styles.permissionTitle}>{permission.title}</Text>
                <Text style={styles.permissionDescription}>{permission.description}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={16} color={COLORS.info} />
          <Text style={styles.infoText}>
            You can change these permissions later in settings.
          </Text>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.allowButton}
            onPress={handleContinue}
            activeOpacity={0.85}
          >
            <Text style={styles.allowButtonText}>Allow Selected</Text>
            <Ionicons name="arrow-forward" size={18} color={COLORS.textWhite} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 18,
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 14,
  },
  selectionSummary: {
    alignSelf: 'center',
    backgroundColor: COLORS.infoLight,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 12,
  },
  selectionSummaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  grid: {
    gap: 10,
  },
  permissionCard: {
    width: '100%',
    minHeight: 96,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.backgroundGray,
    padding: 12,
  },
  permissionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#EEF4FF',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  permissionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionIconSelected: {
    backgroundColor: COLORS.primary,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleSelected: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  permissionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  permissionDescription: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.infoLight,
    borderRadius: 12,
    padding: 10,
    marginTop: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 12,
  },
  allowButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 12,
    width: '70%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  allowButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
});


