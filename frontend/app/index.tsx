import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '@/src/constants/colors';

const introLogo = require('../assets/images/logoIntro.png');

export default function SplashScreen() {
  const router = useRouter();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;
  const translateY = useRef(new Animated.Value(18)).current;
  const accentPulse = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 7,
        tension: 55,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(accentPulse, {
          toValue: 1.08,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(accentPulse, {
          toValue: 0.92,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    const timer = setTimeout(() => {
      router.replace('/permissions');
    }, 4500);

    return () => clearTimeout(timer);
  }, [accentPulse, fade, router, scale, translateY]);

  return (
    <View style={styles.container}>
      <View style={[styles.softCircle, styles.circleTopRight]} />
      <View style={[styles.softCircle, styles.circleMidRight]} />
      <View style={[styles.softCircle, styles.circleBottomLeft]} />

      <Animated.View style={[styles.topAccentRow, { opacity: fade }]}>
        <View style={styles.accentLine} />
        <Animated.View style={[styles.accentDot, { transform: [{ scale: accentPulse }] }]} />
        <View style={styles.accentLine} />
      </Animated.View>

      <Animated.View
        style={[
          styles.mainContent,
          {
            opacity: fade,
            transform: [{ translateY }, { scale }],
          },
        ]}
      >
        <Image source={introLogo} style={styles.logo} resizeMode="contain" />

        <View style={styles.taglineBlock}>
          <View style={styles.taglineRule} />
          <Text style={styles.tagline}>YOUR FINANCIAL PARTNER</Text>
          <View style={styles.taglineRule} />
        </View>

        <Text style={styles.subtitle}>Empowering Your Financial Journey</Text>
      </Animated.View>

      <Animated.View style={[styles.bottomAccentRow, { opacity: fade }]}>
        <View style={styles.diamond} />
        <View style={styles.diamond} />
        <View style={styles.diamond} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCFCFD',
    paddingHorizontal: 24,
    paddingTop: 90,
    paddingBottom: 72,
  },
  softCircle: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(46, 88, 171, 0.08)',
    backgroundColor: 'rgba(66, 108, 190, 0.035)',
  },
  circleTopRight: {
    width: 360,
    height: 360,
    top: -70,
    right: -180,
  },
  circleMidRight: {
    width: 170,
    height: 170,
    right: -42,
    top: '49%',
  },
  circleBottomLeft: {
    width: 310,
    height: 310,
    left: -145,
    bottom: -112,
  },
  topAccentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
  },
  accentLine: {
    width: 82,
    height: 1.5,
    backgroundColor: 'rgba(35, 70, 140, 0.2)',
  },
  accentDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#2D4F99',
    marginHorizontal: 22,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 210,
    height: 140,
    marginBottom: 54,
  },
  taglineBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 18,
  },
  taglineRule: {
    flex: 1,
    height: 1.6,
    backgroundColor: '#2E4F95',
    maxWidth: 58,
  },
  tagline: {
    color: '#2E4F95',
    fontSize: 19,
    fontWeight: '600',
    letterSpacing: 4,
    textAlign: 'center',
    marginHorizontal: 18,
  },
  subtitle: {
    color: '#8190A9',
    fontSize: 17,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  bottomAccentRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  diamond: {
    width: 11,
    height: 11,
    backgroundColor: 'rgba(46, 79, 149, 0.28)',
    transform: [{ rotate: '45deg' }],
  },
});
