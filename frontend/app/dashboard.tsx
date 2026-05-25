import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { AppButton } from '@/src/components/common/AppButton';
import { AppCard } from '@/src/components/common/AppCard';
import { BannerCarousel } from '@/src/components/common/BannerCarousel';
import { AppScreen } from '@/src/components/layout/AppScreen';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import { useDashboardData } from '@/src/hooks/useAppData';
import { getApplicationData, resetApplicationData, updateApplicationData } from '@/src/store/applicationStore';
import {
  createQuessApplicantCode,
  createQuessApplicant,
  fetchApplicantStatus,
  getBackendApplicantId,
  getBackendToken,
} from '@/src/services/backendApi';
import { quessApplicantId } from '@/src/services/apiConfig';
import * as mockApi from '@/src/services/mockApi';
import type { DashboardPayload } from '@/src/types/domain';
import { formatInitials } from '@/src/utils/formatters';

const dashboardLogo = require('../assets/images/logoDashboard.png');

type ApplicantPrefill = {
  firstName?: string;
  lastName?: string;
  mobile?: string;
  email?: string;
  aadhaar?: string;
  permanentAddressLine1?: string;
  permanentCity?: string;
  permanentState?: string;
  permanentPincode?: string;
  officeAddressLine1?: string;
  officeCity?: string;
  officeState?: string;
  officePincode?: string;
};

type ApiApplicantData = {
  id?: number | string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  name?: string;
  contactNo?: string;
  mobile?: string;
  phone?: string;
  email?: string;
  emailId?: string;
  addressLine?: string;
  address?: string;
  pinCode?: string;
  pincode?: string;
  city?: string | null;
  state?: string;
  aadhaar?: string;
  aadhaarNumber?: string;
  officeAddress1?: string;
  officeAddressLine1?: string;
  officeCity?: string;
  officeState?: string;
  officePinCode?: string;
  officePincode?: string;
  permanentAddress1?: string;
  permanentAddressLine1?: string;
  permanentCity?: string;
  permanentState?: string;
  permanentPinCode?: string;
  permanentPincode?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

function readString(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];

    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }

    if (typeof value === 'number') {
      return String(value);
    }
  }

  return undefined;
}

function hasApplicantFields(record: Record<string, unknown>) {
  return Boolean(
    readString(record, [
      'firstName',
      'lastName',
      'fullName',
      'name',
      'contactNo',
      'mobile',
      'phone',
      'aadhaarNumber',
      'aadhaar',
      'permanentAddress1',
      'addressLine',
      'address',
    ]) || typeof record.id === 'number'
  );
}

function getApplicantData(response: unknown) {
  const queue = [asRecord(response)].filter((item): item is Record<string, unknown> => Boolean(item));
  const visited = new Set<Record<string, unknown>>();
  const preferredKeys = [
    'applicant',
    'customer',
    'user',
    'data',
    'result',
    'payload',
    'details',
    'profile',
  ];

  while (queue.length > 0) {
    const record = queue.shift();

    if (!record || visited.has(record)) {
      continue;
    }

    visited.add(record);

    if (hasApplicantFields(record)) {
      return record;
    }

    preferredKeys.forEach((key) => {
      const nested = asRecord(record[key]);

      if (nested && !visited.has(nested)) {
        queue.push(nested);
      }
    });
  }

  return null;
}

function isSuccessResponse(response: unknown) {
  const payload = asRecord(response);

  const nested =
    asRecord(payload?.data) ??
    asRecord(payload?.result) ??
    asRecord(payload?.payload) ??
    asRecord(payload?.applicant);

  return (
    payload?.success === true ||
    nested?.success === true ||
    Boolean(getApplicantData(response)) ||
    Boolean(getBackendToken(asRecord(response)))
  );
}

function isFailureResponse(response: unknown) {
  const payload = asRecord(response);

  const nested =
    asRecord(payload?.data) ??
    asRecord(payload?.result) ??
    asRecord(payload?.payload) ??
    asRecord(payload?.applicant);

  if (getBackendToken(asRecord(response))) {
    return false;
  }

  return payload?.success === false || nested?.success === false;
}

function isAlreadyProcessedApplicant(response: unknown) {
  const payload = asRecord(response);
  const nested =
    asRecord(payload?.data) ??
    asRecord(payload?.result) ??
    asRecord(payload?.payload) ??
    asRecord(payload?.applicant);

  const message = String(
    payload?.message ??
      nested?.message ??
      ''
  ).toLowerCase();

  return (
    response instanceof Error ||
    message.includes('face match already done') ||
    message.includes('already exists') ||
    message.includes('already processed') ||
    message.includes('already completed') ||
    message.includes('already in process') ||
    message.includes('application in process')
  );
}

function buildApplicantPrefill(response: unknown): ApplicantPrefill | null {
  const applicant = getApplicantData(response);

  if (!applicant) {
    return null;
  }

  const apiApplicant = applicant as ApiApplicantData;
  const displayName = apiApplicant.fullName ?? apiApplicant.name;
  const [firstNameFromDisplayName, ...remainingNameParts] = displayName?.trim().split(/\s+/) ?? [];
  const prefill: ApplicantPrefill = {
    firstName: apiApplicant.firstName ?? firstNameFromDisplayName,
    lastName: apiApplicant.lastName ?? remainingNameParts.join(' '),
    mobile: apiApplicant.contactNo ?? apiApplicant.mobile ?? apiApplicant.phone,
    email: apiApplicant.email ?? apiApplicant.emailId,
    aadhaar: apiApplicant.aadhaarNumber ?? apiApplicant.aadhaar,
    permanentAddressLine1:
      apiApplicant.permanentAddress1 ??
      apiApplicant.permanentAddressLine1 ??
      apiApplicant.addressLine ??
      apiApplicant.address,
    permanentCity: apiApplicant.permanentCity ?? apiApplicant.city ?? undefined,
    permanentState: apiApplicant.permanentState ?? apiApplicant.state,
    permanentPincode:
      apiApplicant.permanentPinCode ??
      apiApplicant.permanentPincode ??
      apiApplicant.pinCode ??
      apiApplicant.pincode,
    officeAddressLine1: apiApplicant.officeAddress1 ?? apiApplicant.officeAddressLine1,
    officeCity: apiApplicant.officeCity,
    officeState: apiApplicant.officeState,
    officePincode: apiApplicant.officePinCode ?? apiApplicant.officePincode,
  };
  const cleanedPrefill = Object.fromEntries(
    Object.entries(prefill).filter(([, value]) => typeof value === 'string' && value.length > 0)
  ) as ApplicantPrefill;

  return Object.keys(cleanedPrefill).length > 0 ? cleanedPrefill : null;
}

export default function DashboardScreen() {
  const router = useRouter();
  const { showModal, showToast } = useFeedback();
  const { data, isLoading, isError, refetch } = useDashboardData();
  const [fallbackData, setFallbackData] = React.useState<DashboardPayload | null>(null);
  const [isCreatingApplicant, setIsCreatingApplicant] = React.useState(false);
  const dashboardData = data ?? fallbackData;

  React.useEffect(() => {
    if (!isError || fallbackData) {
      return;
    }

    mockApi.fetchDashboardData().then(setFallbackData).catch(() => undefined);
  }, [fallbackData, isError]);

  const currentLoan = useMemo(
    () => dashboardData?.loans.find((loan) => loan.status === 'active') ?? null,
    [dashboardData]
  );

  if (isLoading || !dashboardData) {
    return (
      <AppScreen contentStyle={styles.loadingState}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>
          {isError ? 'Preparing demo dashboard...' : 'Loading dashboard experience...'}
        </Text>
        {isError ? (
          <AppButton label="Retry" icon="refresh-outline" onPress={() => refetch()} />
        ) : null}
      </AppScreen>
    );
  }

  const unreadNotifications = dashboardData ? 2 : 0;

  const handleApplyLoan = async () => {
    if (isCreatingApplicant) {
      return;
    }

    const currentApplication = getApplicationData();
    const mobileFromSession = currentApplication.mobile.trim();

    if (!mobileFromSession) {
      showModal('Mobile number missing', 'Please complete OTP verification and try again.');
      return;
    }

    try {
      setIsCreatingApplicant(true);
      resetApplicationData();
      updateApplicationData({
        mobile: mobileFromSession,
        phoneVerified: currentApplication.phoneVerified,
        otpLastSentAt: currentApplication.otpLastSentAt,
        backendToken: currentApplication.backendToken,
      });

      const applicantCode = quessApplicantId || createQuessApplicantCode(mobileFromSession);
      const createApplicantResponse = await createQuessApplicant(mobileFromSession, applicantCode);
      console.log('CREATE APPLICANT RESPONSE:', createApplicantResponse);
      const isApplicantEligible = isSuccessResponse(createApplicantResponse);

      if (isFailureResponse(createApplicantResponse) || !isApplicantEligible) {
        if (isAlreadyProcessedApplicant(createApplicantResponse)) {
          showToast('Existing customer found. Starting another loan application.', 'info');
        } else {
          showModal('Not eligible', 'You are not eligible.');
          return;
        }
      }

      if (!isApplicantEligible && !isAlreadyProcessedApplicant(createApplicantResponse)) {
        showModal('Not eligible', 'You are not eligible.');
        return;
      }

      let apiApplicantData = getApplicantData(createApplicantResponse);
      let applicantResponse = createApplicantResponse;
      const createResponseToken = getBackendToken(createApplicantResponse);

      if (!apiApplicantData && createResponseToken) {
        const applicantStatusResponse = await fetchApplicantStatus();
        const statusApplicantData = getApplicantData(applicantStatusResponse);

        if (isFailureResponse(applicantStatusResponse)) {
          showModal('Not eligible', 'You are not eligible.');
          return;
        }

        if (statusApplicantData && isSuccessResponse(applicantStatusResponse)) {
          apiApplicantData = statusApplicantData;
          applicantResponse = applicantStatusResponse;
        }
      }

      console.log('APPLICANT PREFILL SOURCE: API', apiApplicantData);
      const applicantPrefill = apiApplicantData ? buildApplicantPrefill(applicantResponse) : null;

      const applicationPrefill = {
        ...(applicantPrefill ?? {}),
        backendToken: createResponseToken ?? getApplicationData().backendToken,
        backendApplicantCode: applicantCode,
        backendApplicantId: getBackendApplicantId(applicantResponse) ?? getBackendApplicantId(createApplicantResponse),
      };

      console.log('APPLICANT PREFILL SAVED:', applicationPrefill);
      updateApplicationData(applicationPrefill);

      showToast(
        applicantPrefill ? 'Applicant details loaded.' : 'Applicant eligible. Please fill the form.',
        'success'
      );
      router.push('/loan-application');
    } catch (requestError) {
      showModal(
        'Applicant creation failed',
        requestError instanceof Error
          ? requestError.message
          : 'Unable to create applicant. Please try again.'
      );
    } finally {
      setIsCreatingApplicant(false);
    }
  };

  return (
    <AppScreen scroll contentStyle={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileButton} onPress={() => router.push('/account-details')}>
          <Text style={styles.profileInitials}>{formatInitials(dashboardData.user.name)}</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Image source={dashboardLogo} style={styles.headerLogo} resizeMode="contain" />
        </View>

        <TouchableOpacity style={styles.notificationButton} onPress={() => router.push('/notifications')}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
          {unreadNotifications > 0 ? <View style={styles.notificationBadge} /> : null}
        </TouchableOpacity>
      </View>

      <AppCard style={styles.scoreCard}>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreValue}>{dashboardData.creditScore.score}</Text>
          <Text style={styles.scoreMax}>/{dashboardData.creditScore.maxScore}</Text>
        </View>
        <View style={styles.scoreCopy}>
          <Text style={styles.sectionOverline}>Credit snapshot</Text>
          <Text style={styles.scoreTitle}>{dashboardData.creditScore.rating}</Text>
          <Text style={styles.scoreDescription}>{dashboardData.creditScore.description}</Text>
        </View>
      </AppCard>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured offers</Text>
        <BannerCarousel
          banners={dashboardData.banners}
          loading={isCreatingApplicant}
          onPress={(banner) => {
            if (banner.title === 'Trusted Alerts') {
              router.push('/notifications');
              return;
            }

            handleApplyLoan();
          }}
        />
      </View>

      {currentLoan ? (
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Current loan</Text>
            <TouchableOpacity onPress={() => router.push('/loan-history')}>
              <Text style={styles.linkText}>View all</Text>
            </TouchableOpacity>
          </View>

          <AppCard>
            <View style={styles.loanHeader}>
              <View>
                <Text style={styles.loanType}>{currentLoan.type}</Text>
                <Text style={styles.loanNumber}>{currentLoan.loanNumber}</Text>
              </View>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>{currentLoan.status.toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.loanGrid}>
              <View style={styles.loanMetric}>
                <Text style={styles.loanLabel}>Loan amount</Text>
                <Text style={styles.loanValue} numberOfLines={1} adjustsFontSizeToFit>
                  {currentLoan.amount}
                </Text>
              </View>
              <View style={styles.loanMetric}>
                <Text style={styles.loanLabel}>Outstanding</Text>
                <Text style={styles.loanValue} numberOfLines={1} adjustsFontSizeToFit>
                  {currentLoan.outstandingAmount}
                </Text>
              </View>
              <View style={styles.loanMetric}>
                <Text style={styles.loanLabel}>Next EMI</Text>
                <Text style={styles.loanValue} numberOfLines={1} adjustsFontSizeToFit>
                  {currentLoan.nextDueAmount}
                </Text>
              </View>
              <View style={styles.loanMetric}>
                <Text style={styles.loanLabel}>Due date</Text>
                <Text style={styles.loanValue} numberOfLines={1} adjustsFontSizeToFit>
                  {currentLoan.dueDate}
                </Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${currentLoan.progress * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>{Math.round(currentLoan.progress * 100)}% repaid</Text>

            <View style={styles.loanActions}>
              <View style={styles.actionHalf}>
                <AppButton
                  label="Repay"
                  icon="wallet-outline"
                  onPress={() => router.push(`/loan-repayment?loanId=${currentLoan.id}`)}
                />
              </View>
              <View style={styles.actionHalf}>
                <AppButton
                  label="Statement"
                  icon="download-outline"
                  variant="secondary"
                  onPress={() => showToast(`Statement queued for ${currentLoan.loanNumber}.`, 'info')}
                />
              </View>
            </View>
          </AppCard>
        </View>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Products</Text>
          <TouchableOpacity onPress={() => showToast('Products use cached query data for smoother navigation.', 'info')}>
            <Text style={styles.linkText}>Why it feels faster</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.productGrid}>
          {dashboardData.products.map((product) => (
            <TouchableOpacity
              key={product.id}
              style={styles.productCard}
              activeOpacity={0.9}
              onPress={handleApplyLoan}
            >
              <View
                style={[
                  styles.productIcon,
                  product.tone === 'success'
                    ? styles.productIconSuccess
                    : product.tone === 'accent'
                      ? styles.productIconAccent
                      : styles.productIconPrimary,
                ]}
              >
                <Ionicons
                  name={product.icon as keyof typeof Ionicons.glyphMap}
                  size={22}
                  color={product.tone === 'success' ? COLORS.success : COLORS.primary}
                />
              </View>
              <Text style={styles.productTitle}>{product.name}</Text>
              <Text style={styles.productDescription}>{product.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: COLORS.background,
    gap: 22,
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    gap: 12,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
    minHeight: 48,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitials: {
    color: COLORS.textWhite,
    fontWeight: '800',
    fontSize: 16,
  },
  headerCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  headerLogo: {
    width: 154,
    height: 38,
  },
  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: 18,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  notificationBadge: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
  },
  scoreCard: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  scoreBadge: {
    width: 86,
    height: 86,
    borderRadius: 30,
    backgroundColor: COLORS.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scoreMax: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  scoreCopy: {
    flex: 1,
    gap: 4,
  },
  sectionOverline: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  scoreTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scoreDescription: {
    color: COLORS.textSecondary,
    lineHeight: 20,
    fontSize: 13,
  },
  section: {
    gap: 12,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  loanType: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  loanNumber: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.successLight,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    color: COLORS.success,
    fontSize: 10,
    fontWeight: '800',
  },
  loanGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 12,
    rowGap: 10,
    marginBottom: 14,
  },
  loanMetric: {
    flexBasis: '47%',
    flexGrow: 1,
    minWidth: 138,
  },
  loanLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginBottom: 3,
  },
  loanValue: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.gray200,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.success,
  },
  progressText: {
    color: COLORS.textSecondary,
    textAlign: 'right',
    fontSize: 11,
    marginBottom: 12,
  },
  loanActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionHalf: {
    flex: 1,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  productCard: {
    width: '48%',
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: 16,
    gap: 10,
  },
  productIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productIconPrimary: {
    backgroundColor: COLORS.infoLight,
  },
  productIconAccent: {
    backgroundColor: COLORS.surfaceTint,
  },
  productIconSuccess: {
    backgroundColor: COLORS.successLight,
  },
  productTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  productDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
});
