import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { getShadowStyle } from '@/src/utils/shadows';

type Props = {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'success';
};

export function AppButton({
  label,
  onPress,
  icon,
  disabled = false,
  loading = false,
  variant = 'primary',
}: Props) {
  const palette = getPalette(variant, disabled);

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: palette.background, borderColor: palette.border },
        !disabled && variant !== 'secondary' ? getShadowStyle() : null,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.88}
    >
      <View style={styles.content}>
        {loading ? <ActivityIndicator color={palette.text} /> : null}
        {!loading && icon ? <Ionicons name={icon} size={18} color={palette.text} /> : null}
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}

function getPalette(variant: Props['variant'], disabled: boolean) {
  if (disabled) {
    return {
      background: COLORS.gray300,
      border: COLORS.gray300,
      text: COLORS.textMuted,
    };
  }

  if (variant === 'secondary') {
    return {
      background: COLORS.surfaceTint,
      border: COLORS.border,
      text: COLORS.primary,
    };
  }

  if (variant === 'success') {
    return {
      background: COLORS.success,
      border: COLORS.success,
      text: COLORS.textWhite,
    };
  }

  return {
    background: COLORS.primary,
    border: COLORS.primary,
    text: COLORS.textWhite,
  };
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 16,
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderWidth: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
  },
});
