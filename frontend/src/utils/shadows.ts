import { Platform, type ViewStyle } from 'react-native';

export function getShadowStyle(options?: {
  color?: string;
  opacity?: number;
  radius?: number;
  y?: number;
  blur?: number;
}): ViewStyle {
  const {
    color = '#163A86',
    opacity = 0.14,
    radius = 18,
    y = 10,
    blur = 24,
  } = options ?? {};

  if (Platform.OS === 'web') {
    return {
      boxShadow: `0px ${y}px ${blur}px rgba(22, 58, 134, ${opacity})`,
    };
  }

  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: y },
    shadowOpacity: opacity,
    shadowRadius: radius,
    elevation: Math.max(4, Math.round(radius / 2)),
  };
}
