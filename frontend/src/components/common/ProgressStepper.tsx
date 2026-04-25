import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/src/constants/colors';

type Props = {
  current: number;
  total: number;
};

export function ProgressStepper({ current, total }: Props) {
  const progress = Math.max(0, Math.min(100, (current / total) * 100));

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress}%` as const }]} />
      </View>
      <Text style={styles.label}>
        Step {current} of {total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.gray200,
    overflow: 'hidden',
    marginBottom: 8,
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 999,
  },
  label: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
