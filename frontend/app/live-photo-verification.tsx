import React, { useRef, useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { COLORS } from '@/src/constants/colors';
import { updateApplicationData, useApplicationStore } from '@/src/store/applicationStore';

const WEB_CAPTURE_TOKEN = 'web-captured-selfie';

export default function LivePhotoVerificationScreen() {
  const router = useRouter();
  const application = useApplicationStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(application.selfieUri);
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef<any>(null);

  const hasCapturedPhoto = Boolean(photoUri);
  const permissionGranted = permission?.granted;

  const requestCameraAccess = async () => {
    if (permissionGranted) {
      return true;
    }

    const nextPermission = await requestPermission();
    return nextPermission.granted;
  };

  const handleCapture = async () => {
    if (isCapturing) {
      return;
    }

    const granted = await requestCameraAccess();
    if (!granted) {
      return;
    }

    if (Platform.OS === 'web') {
      setPhotoUri(WEB_CAPTURE_TOKEN);
      updateApplicationData({ selfieUri: WEB_CAPTURE_TOKEN });
      return;
    }

    setIsCapturing(true);

    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.7,
        skipProcessing: true,
      });

      if (photo?.uri) {
        setPhotoUri(photo.uri);
        updateApplicationData({ selfieUri: photo.uri });
      }
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRetake = () => {
    setPhotoUri(null);
    updateApplicationData({ selfieUri: null });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Live Selfie Verification</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '75%' }]} />
          </View>
          <Text style={styles.progressText}>Step 3 of 4</Text>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <Ionicons name="camera" size={18} color={COLORS.textWhite} />
            <Text style={styles.heroBadgeText}>Front Camera Selfie</Text>
          </View>
          <Text style={styles.title}>Capture a live selfie</Text>
          <Text style={styles.subtitle}>
            Match the applicant with the submitted KYC. Keep the face centered and clearly
            visible before continuing.
          </Text>
        </View>

        <View style={styles.cameraCard}>
          <View style={styles.cameraHeader}>
            <Text style={styles.cameraHeaderText}>Camera Preview</Text>
            <View style={styles.cameraHeaderTag}>
              <Ionicons name="scan-circle-outline" size={16} color={COLORS.primary} />
              <Text style={styles.cameraHeaderTagText}>Live Face Match</Text>
            </View>
          </View>

          <View style={styles.cameraFrame}>
            {hasCapturedPhoto ? (
              <>
                {photoUri !== WEB_CAPTURE_TOKEN ? (
                  <Image source={{ uri: photoUri! }} style={styles.capturedImage} />
                ) : (
                  <View style={styles.webPreviewFallback}>
                    <Ionicons name="person-circle" size={120} color={COLORS.success} />
                    <Text style={styles.webPreviewText}>Live selfie captured on web preview</Text>
                  </View>
                )}
                <View style={styles.captureSuccessBadge}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.textWhite} />
                  <Text style={styles.captureSuccessText}>Selfie captured</Text>
                </View>
              </>
            ) : permissionGranted ? (
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing="front"
                mode="picture"
              />
            ) : (
              <View style={styles.permissionPlaceholder}>
                <Ionicons name="camera-outline" size={84} color={COLORS.primary} />
                <Text style={styles.permissionTitle}>Camera access required</Text>
                <Text style={styles.permissionText}>
                  Allow camera access to capture the applicant&apos;s live selfie for verification.
                </Text>
              </View>
            )}

            {!hasCapturedPhoto ? (
              <>
                <View style={styles.faceGuide} />
                <Text style={styles.overlayHint}>Align the face inside the oval frame</Text>
              </>
            ) : null}
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={hasCapturedPhoto ? handleRetake : requestCameraAccess}
              activeOpacity={0.85}
            >
              <Ionicons
                name={hasCapturedPhoto ? 'refresh' : 'key-outline'}
                size={18}
                color={COLORS.primary}
              />
              <Text style={styles.secondaryButtonText}>
                {hasCapturedPhoto ? 'Retake' : 'Enable Camera'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.captureButton, isCapturing && styles.captureButtonDisabled]}
              onPress={hasCapturedPhoto ? () => router.push('/loan-agreement') : handleCapture}
              activeOpacity={0.9}
              disabled={isCapturing}
            >
              <Ionicons
                name={hasCapturedPhoto ? 'arrow-forward' : 'camera'}
                size={18}
                color={COLORS.textWhite}
              />
              <Text style={styles.captureButtonText}>
                {isCapturing ? 'Capturing...' : hasCapturedPhoto ? 'Continue' : 'Capture Selfie'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>Before you continue</Text>

          <View style={styles.instructionRow}>
            <Ionicons name="sunny-outline" size={18} color={COLORS.primary} />
            <Text style={styles.instructionText}>Use a well-lit environment.</Text>
          </View>

          <View style={styles.instructionRow}>
            <Ionicons name="person-outline" size={18} color={COLORS.primary} />
            <Text style={styles.instructionText}>Remove masks, caps, or anything covering the face.</Text>
          </View>

          <View style={styles.instructionRow}>
            <Ionicons name="phone-portrait-outline" size={18} color={COLORS.primary} />
            <Text style={styles.instructionText}>Hold the phone steady until the capture is complete.</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !hasCapturedPhoto && styles.continueButtonDisabled,
          ]}
          onPress={() => router.push('/loan-agreement')}
          disabled={!hasCapturedPhoto}
          activeOpacity={0.85}
        >
          <Text style={styles.continueButtonText}>Continue to Agreement</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.textWhite} />
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  progressContainer: {
    marginBottom: 18,
  },
  progressBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.gray200,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  progressText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  heroCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  heroBadgeText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  cameraCard: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 18,
  },
  cameraHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cameraHeaderText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cameraHeaderTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  cameraHeaderTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  cameraFrame: {
    height: 390,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#081120',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  camera: {
    ...StyleSheet.absoluteFillObject,
  },
  permissionPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  permissionTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
  permissionText: {
    marginTop: 8,
    textAlign: 'center',
    color: '#CBD5E1',
    lineHeight: 21,
    fontSize: 14,
  },
  faceGuide: {
    width: 210,
    height: 280,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    backgroundColor: 'transparent',
  },
  overlayHint: {
    position: 'absolute',
    bottom: 22,
    color: COLORS.textWhite,
    fontSize: 13,
    fontWeight: '600',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  captureButton: {
    flex: 1.3,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  captureButtonDisabled: {
    opacity: 0.7,
  },
  captureButtonText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 14,
  },
  capturedImage: {
    width: '100%',
    height: '100%',
  },
  captureSuccessBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.92)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  captureSuccessText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 12,
  },
  webPreviewFallback: {
    alignItems: 'center',
    gap: 12,
  },
  webPreviewText: {
    color: COLORS.textWhite,
    fontWeight: '600',
    fontSize: 14,
  },
  instructionsCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    gap: 14,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  instructionRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  instructionText: {
    flex: 1,
    color: COLORS.textSecondary,
    lineHeight: 21,
    fontSize: 14,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 34,
  },
  continueButton: {
    borderRadius: 14,
    paddingVertical: 17,
    backgroundColor: COLORS.success,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  continueButtonDisabled: {
    backgroundColor: COLORS.gray300,
  },
  continueButtonText: {
    color: COLORS.textWhite,
    fontSize: 17,
    fontWeight: '700',
  },
});


