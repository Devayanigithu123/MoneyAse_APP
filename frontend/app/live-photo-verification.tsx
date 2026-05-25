import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { COLORS } from '@/src/constants/colors';
import { AppButton } from '@/src/components/common/AppButton';
import { AppCard } from '@/src/components/common/AppCard';
import { AppHeader } from '@/src/components/common/AppHeader';
import { ProgressStepper } from '@/src/components/common/ProgressStepper';
import { AppScreen } from '@/src/components/layout/AppScreen';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { updateApplicationData, useApplicationStore } from '@/src/store/applicationStore';
import { checkLiveness, faceMatch } from '@/src/services/backendApi';
import { readAsStringAsync, EncodingType } from 'expo-file-system/legacy';

const WEB_CAPTURE_TOKEN = 'web-captured-selfie';
const WEB_CAPTURE_BASE64 = '/9j/4AAQSkZJRg==';
const MAX_SELFIE_BASE64_LENGTH = 350_000;

function normalizeBase64Image(value: string) {
  return value.includes(',') ? value.split(',').pop() ?? value : value;
}

async function compressSelfie(uri: string) {
  const compressed = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 320 } }],
    {
      compress: 0.15,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    }
  );

  let base64 = compressed.base64 ? normalizeBase64Image(compressed.base64) : null;

  if (!base64 && Platform.OS !== 'web' && compressed.uri) {
    try {
      base64 = normalizeBase64Image(
        await readAsStringAsync(compressed.uri, { encoding: EncodingType.Base64 })
      );
    } catch {
      base64 = null;
    }
  }

  return {
    uri: compressed.uri,
    base64,
  };
}

async function resolveSelfieBase64ForUpload(photoUri: string | null, photoBase64: string | null) {
  if (Platform.OS === 'web') {
    return photoBase64?.trim() ? normalizeBase64Image(photoBase64) : null;
  }

  const trimmedMem = photoBase64?.trim() ?? '';
  if (trimmedMem.length > 0) {
    return normalizeBase64Image(trimmedMem);
  }

  if (
    photoUri &&
    photoUri !== WEB_CAPTURE_TOKEN &&
    (photoUri.startsWith('file:') || photoUri.startsWith('content:'))
  ) {
    try {
      const raw = await readAsStringAsync(photoUri, { encoding: EncodingType.Base64 });
      return raw ? normalizeBase64Image(raw) : null;
    } catch {
      return null;
    }
  }

  return null;
}

function readSuccessFlag(payload: unknown) {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  const root = payload as Record<string, unknown>;
  const nested = [
    root,
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root.result && typeof root.result === 'object'
        ? (root.result as Record<string, unknown>)
        : root.payload && typeof root.payload === 'object'
          ? (root.payload as Record<string, unknown>)
          : null,
  ].filter((item): item is Record<string, unknown> => Boolean(item));

  return nested.some((item) => {
    const booleanValue =
      item.success ??
      item.verified ??
      item.isVerified ??
      item.matched ??
      item.match ??
      item.faceMatched ??
      item.liveDetected ??
      item.isLive;
    const statusValue = item.status ?? item.result ?? item.message;

    if (typeof booleanValue === 'boolean') {
      return booleanValue;
    }

    if (typeof booleanValue === 'string') {
      return ['true', 'success', 'verified', 'matched', 'live'].includes(booleanValue.toLowerCase());
    }

    return typeof statusValue === 'string' && ['success', 'verified', 'matched', 'live'].includes(statusValue.toLowerCase());
  });
}

function isAadhaarReferenceImageIssue(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? '');
  const normalizedMessage = message.toLowerCase();

  return (
    normalizedMessage.includes('aadhaar') ||
    normalizedMessage.includes('aadhar') ||
    normalizedMessage.includes('reference image') ||
    normalizedMessage.includes('image processing') ||
    normalizedMessage.includes('download-aadhaar')
  );
}

export default function LivePhotoVerificationScreen() {
  const router = useRouter();
  const { showModal, showToast } = useFeedback();
  const application = useApplicationStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(application.selfieUri);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const cameraRef = useRef<any>(null);
  const hasRequestedPermissionOnMount = useRef(false);

  const hasCapturedPhoto = Boolean(photoUri);
  const permissionGranted = permission?.granted;
  const permissionResolved = permission !== null && permission !== undefined;
  const permissionBlocked = permissionResolved && !permissionGranted && permission?.canAskAgain === false;

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    if (!permissionResolved || permissionGranted || permissionBlocked || hasRequestedPermissionOnMount.current) {
      return;
    }

    hasRequestedPermissionOnMount.current = true;
    requestPermission().catch(() => {
      showToast('Unable to request camera permission right now.', 'warning');
    });
  }, [permissionBlocked, permissionGranted, permissionResolved, requestPermission, showToast]);

  const requestCameraAccess = async () => {
    setCameraError(null);

    if (permissionGranted) {
      return true;
    }

    const nextPermission = await requestPermission();
    if (!nextPermission.granted) {
      showToast('Camera permission is required for live selfie verification.', 'warning');
    }
    return nextPermission.granted;
  };

  const handleCameraMountError = (event: { message: string }) => {
    const message = event.message || 'Camera preview could not start on this device.';
    setCameraError(message);
    showToast('Unable to start the live camera preview.', 'warning');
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
      setPhotoBase64(WEB_CAPTURE_BASE64);
      updateApplicationData({ selfieUri: WEB_CAPTURE_TOKEN });
      showToast('Web selfie preview captured.', 'success');
      return;
    }

    setIsCapturing(true);

    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.1,
        base64: false,
        exif: false,
        maxDownsampling: 8,
      });

      if (photo?.uri) {
        const compressedPhoto = await compressSelfie(photo.uri);

        setPhotoUri(compressedPhoto.uri);
        setPhotoBase64(compressedPhoto.base64);
        updateApplicationData({ selfieUri: compressedPhoto.uri });
        showToast('Selfie captured successfully.', 'success');
      }
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRetake = () => {
    setPhotoUri(null);
    setPhotoBase64(null);
    updateApplicationData({ selfieUri: null });
  };

  const handleLiveVerification = async () => {
    if (isVerifying) {
      return;
    }

    const payloadBase64 = await resolveSelfieBase64ForUpload(photoUri, photoBase64);

    if (!payloadBase64) {
      showModal('Capture selfie again', 'Selfie image data is missing. Please retake the photo.');
      return;
    }

    if (payloadBase64.length > MAX_SELFIE_BASE64_LENGTH) {
      showModal('Retake selfie', 'Selfie image is still too large. Please retake in good lighting and try again.');
      return;
    }

    try {
      setIsVerifying(true);
      const livenessResponse = await checkLiveness(payloadBase64);
      const liveDetected = readSuccessFlag(livenessResponse);

      if (!liveDetected) {
        showModal('Liveness failed', 'Live face verification failed. Please retake the photo.');
        return;
      }

      try {
        const faceMatchResponse = await faceMatch(payloadBase64);
        const faceMatched = readSuccessFlag(faceMatchResponse);

        if (!faceMatched) {
          showToast('Selfie is live. Aadhaar face match could not be confirmed right now.', 'warning');
        }
      } catch (faceMatchError) {
        if (isAadhaarReferenceImageIssue(faceMatchError)) {
          showToast('Selfie verified. Aadhaar image matching will be skipped for this attempt.', 'warning');
        } else {
          throw faceMatchError;
        }
      }

      showToast('Live photo verification completed.', 'success');
      router.push('/loan-agreement');
    } catch (requestError) {
      showModal(
        'Live verification failed',
        requestError instanceof Error
          ? requestError.message
          : 'Unable to complete live verification. Please try again.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <AppScreen scroll contentStyle={styles.container}>
      <AppHeader title="Live Selfie Verification" />
      <ProgressStepper current={3} total={4} />

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Front-camera capture</Text>
        <Text style={styles.heroText}>
          The camera block is placed higher in the screen so the user sees the framing guide sooner and wastes less vertical scrolling.
        </Text>
      </View>

      <AppCard style={styles.cameraCard}>
        <View style={styles.cameraHeader}>
          <Text style={styles.cameraHeaderTitle}>Camera preview</Text>
          <View style={styles.cameraBadge}>
            <Ionicons name="scan-outline" size={16} color={COLORS.primary} />
            <Text style={styles.cameraBadgeText}>Liveness check</Text>
          </View>
        </View>

        <View style={styles.cameraFrame}>
          {hasCapturedPhoto ? (
            photoUri && photoUri !== WEB_CAPTURE_TOKEN ? (
              <Image source={{ uri: photoUri }} style={styles.capturedImage} />
            ) : (
              <View style={styles.placeholderContent}>
                <Ionicons name="person-circle" size={120} color={COLORS.success} />
                <Text style={styles.placeholderTitle}>Captured for web preview</Text>
              </View>
            )
          ) : !permissionResolved ? (
            <View style={styles.placeholderContent}>
              <Ionicons name="hourglass-outline" size={76} color={COLORS.primary} />
              <Text style={styles.placeholderTitle}>Preparing camera access</Text>
              <Text style={styles.placeholderText}>
                Checking camera availability before loading the front-camera preview.
              </Text>
            </View>
          ) : cameraError ? (
            <View style={styles.placeholderContent}>
              <Ionicons name="alert-circle-outline" size={78} color={COLORS.warning} />
              <Text style={styles.placeholderTitle}>Camera preview unavailable</Text>
              <Text style={styles.placeholderText}>{cameraError}</Text>
            </View>
          ) : permissionGranted ? (
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing="front"
              mode="picture"
              pictureSize="640x480"
              onMountError={handleCameraMountError}
            />
          ) : (
            <View style={styles.placeholderContent}>
              <Ionicons name="camera-outline" size={84} color={COLORS.primary} />
              <Text style={styles.placeholderTitle}>
                {permissionBlocked ? 'Camera access is blocked' : 'Enable camera access'}
              </Text>
              <Text style={styles.placeholderText}>
                {permissionBlocked
                  ? 'Allow camera access from your phone settings, then reopen the app to continue the live selfie step.'
                  : 'We use the front camera to align the applicant with the verified KYC profile.'}
              </Text>
            </View>
          )}

          {!hasCapturedPhoto ? (
            <>
              <View style={styles.faceGuide} />
              <Text style={styles.overlayHint}>Keep your face inside the guide</Text>
            </>
          ) : null}
        </View>

        <View style={styles.actionRow}>
          <View style={styles.actionHalf}>
            <AppButton
              label={hasCapturedPhoto ? 'Retake' : cameraError ? 'Retry camera' : 'Enable camera'}
              icon={hasCapturedPhoto ? 'refresh' : 'camera-outline'}
              variant="secondary"
              onPress={hasCapturedPhoto ? handleRetake : requestCameraAccess}
            />
          </View>
          <View style={styles.actionHalf}>
            <AppButton
              label={
                hasCapturedPhoto
                  ? isVerifying
                    ? 'Verifying...'
                    : 'Continue'
                  : isCapturing
                    ? 'Capturing...'
                    : 'Capture'
              }
              icon={hasCapturedPhoto ? 'arrow-forward' : 'camera'}
              onPress={hasCapturedPhoto ? handleLiveVerification : handleCapture}
              disabled={isCapturing || isVerifying}
              loading={isVerifying}
            />
          </View>
        </View>
      </AppCard>

      <AppCard style={styles.instructionsCard}>
        <Text style={styles.instructionsTitle}>Capture tips</Text>
        {[
          'Use a well-lit environment and avoid backlight.',
          'Keep your head centered inside the oval guide.',
          'Remove hats, masks, or strong glare before capturing.',
        ].map((tip) => (
          <View key={tip} style={styles.tipRow}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </AppCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: COLORS.background,
  },
  heroCard: {
    backgroundColor: COLORS.surfaceTint,
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  heroText: {
    color: COLORS.textSecondary,
    lineHeight: 21,
    fontSize: 14,
  },
  cameraCard: {
    marginBottom: 16,
  },
  cameraHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  cameraHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cameraBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.infoLight,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  cameraBadgeText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  cameraFrame: {
    height: 340,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#091322',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  camera: {
    ...StyleSheet.absoluteFillObject,
  },
  placeholderContent: {
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  placeholderTitle: {
    marginTop: 14,
    color: COLORS.textWhite,
    fontSize: 18,
    fontWeight: '800',
  },
  placeholderText: {
    marginTop: 8,
    textAlign: 'center',
    color: '#C7D2E5',
    lineHeight: 21,
    fontSize: 14,
  },
  faceGuide: {
    width: 210,
    height: 260,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.92)',
  },
  overlayHint: {
    position: 'absolute',
    bottom: 20,
    color: COLORS.textWhite,
    fontWeight: '700',
    backgroundColor: 'rgba(15, 23, 42, 0.62)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 12,
  },
  capturedImage: {
    width: '100%',
    height: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  actionHalf: {
    flex: 1,
  },
  instructionsCard: {
    gap: 12,
  },
  instructionsTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  tipText: {
    flex: 1,
    color: COLORS.textSecondary,
    lineHeight: 21,
    fontSize: 14,
  },
});
