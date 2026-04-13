import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { ACHIEVEMENTS_DATA } from '@/src/constants/mockData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Achievement slides - one per screen
const ACHIEVEMENT_SLIDES = [
  {
    id: '1',
    icon: 'people',
    number: '10M+',
    label: 'Customer',
    title: 'Simple tracking',
    description: 'Quick to use',
    illustration: '👥',
  },
  {
    id: '2',
    icon: 'cash',
    number: '0 Cr+',
    label: 'Disbursal',
    title: 'Easy approval',
    description: 'Fast processing',
    illustration: '💰',
  },
  {
    id: '3',
    icon: 'business',
    number: '3+',
    label: 'Lending Partner',
    title: 'Trusted partners',
    description: 'Reliable service',
    illustration: '🏢',
  },
  {
    id: '4',
    icon: 'star',
    number: '500+',
    label: 'Partner',
    title: 'Wide network',
    description: 'Nationwide coverage',
    illustration: '⭐',
  },
];

// Real partner logos
const PARTNERS = [
  { 
    id: '1', 
    name: 'Paykosh',
    logo: 'https://customer-assets.emergentagent.com/job_fintech-otp-hub/artifacts/u2t9zbyj_Paykosh.png.jpeg'
  },
  { 
    id: '2', 
    name: 'Credit Saison',
    logo: 'https://customer-assets.emergentagent.com/job_fintech-otp-hub/artifacts/0uog0hon_image.png'
  },
  { 
    id: '3', 
    name: 'FynX',
    logo: 'https://customer-assets.emergentagent.com/job_fintech-otp-hub/artifacts/eqtu1lao_image.png'
  },
  { 
    id: '4', 
    name: 'Kredit Venture',
    logo: 'https://customer-assets.emergentagent.com/job_fintech-otp-hub/artifacts/mm8g9sil_image.png'
  },
];

export default function PreOnboardingScreen() {
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // Auto-slide every 3 seconds
    const interval = setInterval(() => {
      const nextSlide = (activeSlide + 1) % ACHIEVEMENT_SLIDES.length;
      flatListRef.current?.scrollToIndex({
        index: nextSlide,
        animated: true,
      });
      setActiveSlide(nextSlide);
    }, 3000);

    return () => clearInterval(interval);
  }, [activeSlide]);

  const handleGetStarted = () => {
    router.push('/permissions');
  };

  const handleSkip = () => {
    router.push('/permissions');
  };

  const renderSlide = ({ item }: any) => (
    <View style={styles.slide}>
      <View style={styles.contentCard}>
        <View style={styles.badgeContainer}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.title}</Text>
          </View>
        </View>
        
        <View style={styles.illustrationCard}>
          <Text style={styles.illustration}>{item.illustration}</Text>
          <View style={styles.achievementBadge}>
            <Ionicons name={item.icon as any} size={32} color={COLORS.primary} />
            <Text style={styles.achievementNumber}>{item.number}</Text>
            <Text style={styles.achievementLabel}>{item.label}</Text>
          </View>
        </View>

        <Text style={styles.descriptionText}>{item.description}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        <Image
          source={{
            uri: 'https://customer-assets.emergentagent.com/job_fintech-otp-hub/artifacts/2o6tlxfm_image.png',
          }}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.pagination}>
          {ACHIEVEMENT_SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === activeSlide && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Tagline */}
      <Text style={styles.tagline}>Finance made easy</Text>
      <Text style={styles.subtitle}>Choose the flow that fits your money need</Text>

      {/* Slides */}
      <View style={styles.slidesContainer}>
        <FlatList
          ref={flatListRef}
          data={ACHIEVEMENT_SLIDES}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const slideIndex = Math.round(
              event.nativeEvent.contentOffset.x / SCREEN_WIDTH
            );
            setActiveSlide(slideIndex);
          }}
        />
      </View>

      {/* Trusted Partners */}
      <View style={styles.partnersSection}>
        <Text style={styles.partnersTitle}>TRUSTED LENDING PARTNERS</Text>
        <View style={styles.partnersGrid}>
          {PARTNERS.map((partner) => (
            <View key={partner.id} style={styles.partnerCard}>
              <Image
                source={{ uri: partner.logo }}
                style={styles.partnerLogo}
                resizeMode="contain"
              />
            </View>
          ))}
        </View>
      </View>

      {/* Get Started Button */}
      <TouchableOpacity
        style={styles.getStartedButton}
        onPress={handleGetStarted}
        activeOpacity={0.8}
      >
        <Text style={styles.getStartedButtonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F4F8',
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  skipText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  logo: {
    width: 60,
    height: 60,
  },
  pagination: {
    flexDirection: 'row',
    gap: 6,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.gray300,
  },
  paginationDotActive: {
    width: 20,
    backgroundColor: '#00BCD4',
  },
  tagline: {
    fontSize: 18,
    fontWeight: '600',
    color: '#00BCD4',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    paddingHorizontal: 30,
    marginBottom: 30,
    lineHeight: 28,
  },
  slidesContainer: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  contentCard: {
    width: '100%',
    backgroundColor: COLORS.background,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  badgeContainer: {
    marginBottom: 16,
  },
  badge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textWhite,
  },
  illustrationCard: {
    width: '100%',
    height: 200,
    backgroundColor: '#FFE5E5',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  illustration: {
    fontSize: 80,
  },
  achievementBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  achievementNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 4,
  },
  achievementLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  descriptionText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  partnersSection: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  partnersTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 16,
  },
  partnersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  partnerCard: {
    width: '45%',
    backgroundColor: COLORS.background,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerLogo: {
    width: 100,
    height: 50,
  },
  getStartedButton: {
    backgroundColor: '#00BCD4',
    marginHorizontal: 24,
    marginBottom: 40,
    paddingVertical: 18,
    borderRadius: 50,
    alignItems: 'center',
  },
  getStartedButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
});


