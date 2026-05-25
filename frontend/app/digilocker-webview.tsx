import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Linking from 'expo-linking';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { COLORS } from '@/src/constants/colors';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { initDigilocker } from '@/src/services/backendApi';
import { buildDigilockerCallbackUrl } from '@/src/services/apiConfig';
import { getApplicationData, updateApplicationData } from '@/src/store/applicationStore';

function isHttpUrl(value: string) {
  try {
    const parsed = new URL(value);

    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function readRedirectUrl(payload: unknown) {
  const visited = new Set<object>();

  const inspect = (value: unknown, depth = 0): string | null => {
    if (depth > 4 || value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();

      if (!trimmed || trimmed.toLowerCase() === 'undefined' || trimmed.toLowerCase() === 'null') {
        return null;
      }

      return isHttpUrl(trimmed) ? trimmed : null;
    }

    if (typeof value !== 'object') {
      return null;
    }

    const objectValue = value as object;

    if (visited.has(objectValue)) {
      return null;
    }

    visited.add(objectValue);

    if (Array.isArray(value)) {
      for (const item of value) {
        const match = inspect(item, depth + 1);

        if (match) {
          return match;
        }
      }

      return null;
    }

    const record = value as Record<string, unknown>;
    const prioritizedKeys = [
      'redirectUrl',
      'redirectURL',
      'redirectUri',
      'redirect_uri',
      'url',
      'link',
      'sessionUrl',
      'session_url',
      'data',
      'result',
      'payload',
      'response',
      'body',
      'message',
    ];

    for (const key of prioritizedKeys) {
      const match = inspect(record[key], depth + 1);

      if (match) {
        return match;
      }
    }

    for (const candidate of Object.values(record)) {
      const match = inspect(candidate, depth + 1);

      if (match) {
        return match;
      }
    }

    return null;
  };

  return inspect(payload);
}

function parseMessagePayload(rawValue: string) {
  let text = typeof rawValue === 'string' ? rawValue.trim() : String(rawValue);
  // Older callback pages mistakenly HTML-escaped JSON before postMessage; recover so the bridge still works.
  if (text.includes('&quot;')) {
    text = text.replace(/&quot;/g, '"');
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return rawValue;
  }
}

function isSuccessSignal(payload: unknown) {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  const record = payload as Record<string, unknown>;
  const type = typeof record.type === 'string' ? record.type.toLowerCase() : '';
  const status = typeof record.status === 'string' ? record.status.toLowerCase() : '';

  return type.includes('digilocker_callback') && status.includes('success');
}

function isCallbackUrl(url: string) {
  const normalized = url.toLowerCase();

  return (
    normalized.includes('digilocker/callback') ||
    normalized.includes('/api/quess-emi/digilocker/callback') ||
    normalized.includes('/quess/digilocker/callback') ||
    normalized.includes('moneywise.in/quess/digilocker/callback')
  );
}

function getInjectedSuccessWatcherScript() {
  return `
    (function () {
      if (window.__moneyaseDigilockerWatcherInstalled) {
        return true;
      }

      window.__moneyaseDigilockerWatcherInstalled = true;

      var successPhrases = [
        'documents shared successfully',
        'verification complete',
        'you will be redirected within few seconds',
        'aadhaar details fetched',
        'documents have been securely shared',
        'sharing completed'
      ];
      var sent = false;

      function emitIfReady() {
        if (sent) {
          return;
        }

        var title = document.title || '';
        var bodyText = document.body && document.body.innerText ? document.body.innerText : '';
        var normalized = (title + ' ' + bodyText).toLowerCase();

        for (var i = 0; i < successPhrases.length; i += 1) {
          if (normalized.indexOf(successPhrases[i]) !== -1) {
            sent = true;
            if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'digilocker_callback',
                status: 'success',
                reason: 'page-text'
              }));
            }
            break;
          }
        }
      }

      try {
        var target = document.documentElement || document.body;
        if (target && window.MutationObserver) {
          var observer = new MutationObserver(emitIfReady);
          observer.observe(target, {
            childList: true,
            subtree: true,
            characterData: true
          });
          setTimeout(function () {
            try {
              observer.disconnect();
            } catch (error) {}
          }, 30000);
        }
      } catch (error) {}

      setInterval(emitIfReady, 1000);
      emitIfReady();
      return true;
    })();
  `;
}

export default function DigilockerWebViewScreen() {
  const router = useRouter();
  const { showModal } = useFeedback();
  const params = useLocalSearchParams<{ redirectUrl?: string }>();
  const returnUrl = React.useMemo(() => Linking.createURL('kyc-selection'), []);
  const storedRedirectUrl = getApplicationData().digilockerRedirectUrl ?? '';
  const initialRedirectUrl =
    typeof params.redirectUrl === 'string' &&
    params.redirectUrl.trim() &&
    params.redirectUrl.trim().toLowerCase() !== 'undefined' &&
    params.redirectUrl.trim().toLowerCase() !== 'null' &&
    isHttpUrl(params.redirectUrl.trim())
      ? params.redirectUrl.trim()
      : isHttpUrl(storedRedirectUrl)
        ? storedRedirectUrl.trim()
        : '';
  const [sessionUrl, setSessionUrl] = React.useState(initialRedirectUrl);
  const [isBootstrapping, setIsBootstrapping] = React.useState(!initialRedirectUrl);
  const hasReturnedRef = React.useRef(false);
  const callbackReturnTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const returnToKyc = React.useCallback(
    (reason: string) => {
      if (hasReturnedRef.current) {
        return;
      }

      hasReturnedRef.current = true;
      if (callbackReturnTimerRef.current) {
        clearTimeout(callbackReturnTimerRef.current);
        callbackReturnTimerRef.current = null;
      }
      console.log('DIGILOCKER RETURN TRIGGERED:', reason);
      updateApplicationData({
        kycMethod: 'digilocker',
        digilockerVerified: false,
        digilockerRedirectUrl: sessionUrl || storedRedirectUrl || null,
      });
      router.replace('/kyc-selection?status=success&digilockerStatus=success');
    },
    [router, sessionUrl, storedRedirectUrl]
  );

  React.useEffect(
    () => () => {
      if (callbackReturnTimerRef.current) {
        clearTimeout(callbackReturnTimerRef.current);
        callbackReturnTimerRef.current = null;
      }
    },
    []
  );

  React.useEffect(() => {
    if (sessionUrl) {
      return undefined;
    }

    let isActive = true;

    const bootstrapSession = async () => {
      try {
        setIsBootstrapping(true);
        const callbackUrl = buildDigilockerCallbackUrl(returnUrl);
        const response = await initDigilocker({ callbackUrl });
        const nextRedirectUrl = readRedirectUrl(response);

        if (!isActive) {
          return;
        }

        if (!nextRedirectUrl) {
          throw new Error('DigiLocker redirect URL was not received. Please try again.');
        }

        updateApplicationData({ digilockerRedirectUrl: nextRedirectUrl });
        setSessionUrl(nextRedirectUrl);
      } catch (error) {
        if (isActive) {
          showModal(
            'DigiLocker failed',
            error instanceof Error
              ? error.message
              : 'Unable to start DigiLocker verification. Please try again.'
          );
          router.replace('/kyc-selection');
        }
      } finally {
        if (isActive) {
          setIsBootstrapping(false);
        }
      }
    };

    void bootstrapSession();

    return () => {
      isActive = false;
    };
  }, [returnUrl, router, sessionUrl, showModal]);

  const handleMessage = React.useCallback(
    (event: { nativeEvent: { data: string } }) => {
      const payload = parseMessagePayload(event.nativeEvent.data);

      if (isSuccessSignal(payload)) {
        returnToKyc('bridge-message');
      }
    },
    [returnToKyc]
  );

  const handleShouldStartLoadWithRequest = React.useCallback(
    (request: { url: string }) => {
      if (request.url.startsWith('moneyase://')) {
        returnToKyc('deep-link');
        return false;
      }

      return true;
    },
    [returnToKyc]
  );

  const handleNavigationStateChange = React.useCallback(
    (navigationState: { url?: string }) => {
      if (!navigationState.url || hasReturnedRef.current) {
        return;
      }

      if (isCallbackUrl(navigationState.url)) {
        if (callbackReturnTimerRef.current) {
          clearTimeout(callbackReturnTimerRef.current);
        }

        callbackReturnTimerRef.current = setTimeout(() => {
          returnToKyc('callback-url');
        }, 250);
      }
    },
    [returnToKyc]
  );

  if (isBootstrapping) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>DigiLocker</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.centerState}>
          <ActivityIndicator color={COLORS.primary} />
          <Text style={styles.stateTitle}>Preparing DigiLocker session...</Text>
          <Text style={styles.stateSubtitle}>
            We are fetching a fresh verification session inside the app.
          </Text>
        </View>
      </View>
    );
  }

  if (!sessionUrl) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>DigiLocker</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.centerState}>
          <Ionicons name="link-outline" size={44} color={COLORS.error} />
          <Text style={styles.stateTitle}>DigiLocker link missing</Text>
          <Text style={styles.stateSubtitle}>
            We could not create a verification session. Please try again.
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => router.replace('/kyc-selection')}>
            <Text style={styles.primaryButtonText}>Back to KYC</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>DigiLocker</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.webViewWrap}>
        <WebView
          source={{ uri: sessionUrl }}
          originWhitelist={['http://*', 'https://*']}
          javaScriptEnabled
          domStorageEnabled
          injectedJavaScript={getInjectedSuccessWatcherScript()}
          onMessage={handleMessage}
          onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
          onNavigationStateChange={handleNavigationStateChange}
          onError={(event) => {
            const description =
              event?.nativeEvent?.description || 'Unable to load DigiLocker inside the app.';
            showModal('DigiLocker failed', description);
          }}
      />

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    minHeight: 64,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 42,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 14,
  },
  stateTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  stateSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  primaryButton: {
    minHeight: 50,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryButtonText: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '800',
  },
  webViewWrap: {
    flex: 1,
    position: 'relative',
  },
});
