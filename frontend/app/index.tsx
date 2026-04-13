import React, { useEffect } from 'react';
import { View, StyleSheet, Image, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withRepeat,
  Easing,
  withDelay,
} from 'react-native-reanimated';
import { COLORS } from '@/src/constants/colors';

export default function SplashScreen() {
  const router = useRouter();
  
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.3);
  const rotate = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const taglineOpacity = useSharedValue(0);
  
  // Decorative circles animations
  const circle1Scale = useSharedValue(0);
  const circle2Scale = useSharedValue(0);
  const circle3Scale = useSharedValue(0);
  
  // Gliding background animations
  const circle1X = useSharedValue(0);
  const circle1Y = useSharedValue(0);
  const circle2X = useSharedValue(0);
  const circle2Y = useSharedValue(0);
  const circle3X = useSharedValue(0);
  const circle3Y = useSharedValue(0);

  useEffect(() => {
    // Logo fade in animation
    opacity.value = withTiming(1, {
      duration: 800,
      easing: Easing.ease,
    });

    // Logo scale up - smoother without rotation
    scale.value = withTiming(1, {
      duration: 1200,
      easing: Easing.out(Easing.cubic),
    });

    // Tagline fade in after logo
    taglineOpacity.value = withDelay(
      800,
      withTiming(1, { duration: 600 })
    );

    // Decorative circles animation
    circle1Scale.value = withDelay(
      300,
      withSpring(1, { damping: 10 })
    );
    circle2Scale.value = withDelay(
      500,
      withSpring(1, { damping: 10 })
    );
    circle3Scale.value = withDelay(
      700,
      withSpring(1, { damping: 10 })
    );

    // Smooth gliding background animation (infinite)
    setTimeout(() => {
      circle1X.value = withRepeat(
        withSequence(
          withTiming(30, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
          withTiming(-30, { duration: 4000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
      circle1Y.value = withRepeat(
        withSequence(
          withTiming(20, { duration: 3500, easing: Easing.inOut(Easing.ease) }),
          withTiming(-20, { duration: 3500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );

      circle2X.value = withRepeat(
        withSequence(
          withTiming(-25, { duration: 5000, easing: Easing.inOut(Easing.ease) }),
          withTiming(25, { duration: 5000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
      circle2Y.value = withRepeat(
        withSequence(
          withTiming(-15, { duration: 4500, easing: Easing.inOut(Easing.ease) }),
          withTiming(15, { duration: 4500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );

      circle3X.value = withRepeat(
        withSequence(
          withTiming(20, { duration: 4200, easing: Easing.inOut(Easing.ease) }),
          withTiming(-20, { duration: 4200, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
      circle3Y.value = withRepeat(
        withSequence(
          withTiming(-25, { duration: 3800, easing: Easing.inOut(Easing.ease) }),
          withTiming(25, { duration: 3800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    }, 1000);

    // Pulse effect after initial animation
    setTimeout(() => {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        false
      );
    }, 1500);

    // Navigate after animation
    const timer = setTimeout(() => {
      router.push('/permissions');
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value * pulseScale.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  const circle1Style = useAnimatedStyle(() => ({
    transform: [
      { scale: circle1Scale.value },
      { translateX: circle1X.value },
      { translateY: circle1Y.value },
    ],
  }));

  const circle2Style = useAnimatedStyle(() => ({
    transform: [
      { scale: circle2Scale.value },
      { translateX: circle2X.value },
      { translateY: circle2Y.value },
    ],
  }));

  const circle3Style = useAnimatedStyle(() => ({
    transform: [
      { scale: circle3Scale.value },
      { translateX: circle3X.value },
      { translateY: circle3Y.value },
    ],
  }));

  return (
    <View style={styles.container}>
      {/* Decorative Background Elements */}
      <Animated.View style={[styles.decorativeCircle1, circle1Style]} />
      <Animated.View style={[styles.decorativeCircle2, circle2Style]} />
      <Animated.View style={[styles.decorativeCircle3, circle3Style]} />
      
      {/* Top decorative line */}
      <View style={styles.topDecoration}>
        <View style={styles.decorativeLine} />
        <View style={styles.decorativeDot} />
        <View style={styles.decorativeLine} />
      </View>

      {/* Logo Container */}
      <View style={styles.content}>
        <Animated.View style={[styles.logoContainer, logoStyle]}>
          <View style={styles.logoWrapper}>
            {/* Image Logo Only */}
            <Image
              source={{
                uri: 'https://customer-assets.emergentagent.com/job_fintech-otp-hub/artifacts/2o6tlxfm_image.png',
              }}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={[styles.taglineContainer, taglineStyle]}>
          <View style={styles.taglineDivider} />
          <Text style={styles.taglineText}>Your Financial Partner</Text>
          <View style={styles.taglineDivider} />
        </Animated.View>

        <Animated.Text style={[styles.subtitle, taglineStyle]}>
          Empowering Your Financial Journey
        </Animated.Text>
      </View>

      {/* Bottom decorative element */}
      <View style={styles.bottomDecoration}>
        <View style={styles.decorativeSquare} />
        <View style={styles.decorativeSquare} />
        <View style={styles.decorativeSquare} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorativeCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: -80,
    left: -80,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(30, 58, 138, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(30, 58, 138, 0.08)',
  },
  decorativeCircle3: {
    position: 'absolute',
    top: '50%',
    right: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(96, 165, 250, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.1)',
  },
  topDecoration: {
    position: 'absolute',
    top: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  decorativeLine: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(30, 58, 138, 0.2)',
  },
  decorativeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {
    width: 240,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  taglineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    gap: 16,
  },
  taglineDivider: {
    width: 30,
    height: 1,
    backgroundColor: COLORS.primary,
  },
  taglineText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 12,
    fontWeight: '400',
    letterSpacing: 1,
  },
  bottomDecoration: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    gap: 8,
  },
  decorativeSquare: {
    width: 6,
    height: 6,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
    transform: [{ rotate: '45deg' }],
  },
});


