import React, { useMemo, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import type { PromotionalBanner } from '@/src/types/domain';

type Props = {
  banners: PromotionalBanner[];
  onPress: (banner: PromotionalBanner) => void;
  loading?: boolean;
};

export function BannerCarousel({ banners, onPress, loading = false }: Props) {
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const cardWidth = useMemo(() => Math.max(width - 48, 280), [width]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / cardWidth);
    setActiveIndex(nextIndex);
  };

  return (
    <View>
      <FlatList
        data={banners}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={handleScroll}
        renderItem={({ item }) => (
          <View style={[styles.card, { width: cardWidth }, toneStyles[item.tone]]}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
            <Text style={styles.description}>{item.description}</Text>
            <TouchableOpacity
              style={[styles.cta, loading ? styles.ctaDisabled : null]}
              onPress={() => onPress(item)}
              activeOpacity={0.88}
              disabled={loading}
            >
              <Text style={styles.ctaText}>{loading ? 'Applying...' : item.cta}</Text>
              <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        )}
      />
      <View style={styles.dots}>
        {banners.map((item, index) => (
          <View
            key={item.id}
            style={[styles.dot, index === activeIndex ? styles.dotActive : null]}
          />
        ))}
      </View>
    </View>
  );
}

const toneStyles = StyleSheet.create({
  primary: {
    backgroundColor: COLORS.primary,
  },
  accent: {
    backgroundColor: COLORS.accent,
  },
  success: {
    backgroundColor: COLORS.success,
  },
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 22,
    marginRight: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textWhite,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textWhite,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 16,
  },
  cta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    backgroundColor: COLORS.textWhite,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  ctaDisabled: {
    opacity: 0.75,
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.gray300,
  },
  dotActive: {
    width: 22,
    backgroundColor: COLORS.primary,
  },
});
