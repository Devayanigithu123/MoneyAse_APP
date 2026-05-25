import React, { useEffect } from 'react';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '@/src/constants/colors';
import { AppProviders } from '@/src/providers/AppProviders';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <AppProviders>
      <View style={styles.container}>
        <View style={styles.overlayLayer}>
          <View style={[styles.shape, styles.haloTopLeft]} />
          <View style={[styles.shape, styles.haloRight]} />
          <View style={[styles.shape, styles.haloBottom]} />
          <View style={[styles.shape, styles.ribbonOne]} />
          <View style={[styles.shape, styles.ribbonTwo]} />
          <View style={[styles.shape, styles.ringOne]} />
          <View style={[styles.shape, styles.ringTwo]} />
          <View style={styles.softOverlay} />
        </View>

        <StatusBar style="dark" />
        <View style={styles.contentLayer}>
          <Slot />
        </View>
      </View>
    </AppProviders>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentLayer: {
    flex: 1,
    zIndex: 2,
  },
  overlayLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    pointerEvents: 'none',
  },
  shape: {
    position: 'absolute',
    zIndex: 0,
  },
  haloTopLeft: {
    width: 280,
    height: 280,
    borderRadius: 160,
    top: -170,
    left: -170,
    backgroundColor: 'rgba(17, 43, 107, 0.14)',
  },
  haloRight: {
    width: 260,
    height: 260,
    borderRadius: 140,
    top: 160,
    right: -180,
    backgroundColor: 'rgba(23, 59, 143, 0.12)',
  },
  haloBottom: {
    width: 310,
    height: 310,
    borderRadius: 180,
    bottom: -220,
    left: -110,
    backgroundColor: 'rgba(28, 73, 173, 0.1)',
  },
  ribbonOne: {
    width: 220,
    height: 220,
    borderRadius: 44,
    top: 36,
    left: -190,
    backgroundColor: 'rgba(17, 43, 107, 0.07)',
    transform: [{ rotate: '22deg' }],
  },
  ribbonTwo: {
    width: 240,
    height: 240,
    borderRadius: 52,
    bottom: 60,
    right: -205,
    backgroundColor: 'rgba(23, 59, 143, 0.07)',
    transform: [{ rotate: '-18deg' }],
  },
  ringOne: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1.5,
    borderColor: 'rgba(17, 43, 107, 0.14)',
    top: 92,
    right: -60,
    backgroundColor: 'transparent',
  },
  ringTwo: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1.5,
    borderColor: 'rgba(28, 73, 173, 0.12)',
    bottom: 120,
    left: -52,
    backgroundColor: 'transparent',
  },
  softOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    zIndex: 0,
  },
});
