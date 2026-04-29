import type {
  CreditScoreInfo,
  DashboardPayload,
  LoanStatus,
  LoanSummary,
  NotificationItem,
  UserProfile,
} from '@/src/types/domain';
import * as mockApi from '@/src/services/mockApi';
import * as remoteApi from '@/src/services/remoteApi';
import {
  createPaymentLink,
  fetchApplicantStatus,
  shouldUseBackend,
} from '@/src/services/backendApi';
import {
  getApplicantFullName,
  getApplicationData,
  getMaskedAadhaar,
} from '@/src/store/applicationStore';

type UnknownRecord = Record<string, unknown>;

const readNotificationIds = new Set<string>();

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function asRecordArray(value: unknown) {
  return Array.isArray(value)
    ? value.map((item) => asRecord(item)).filter((item): item is UnknownRecord => Boolean(item))
    : [];
}

function getByPath(source: unknown, path: string) {
  return path.split('.').reduce<unknown>((currentValue, key) => {
    if (!currentValue || typeof currentValue !== 'object') {
      return undefined;
    }

    return (currentValue as UnknownRecord)[key];
  }, source);
}

function findFirstValue(source: unknown, paths: string[]) {
  for (const path of paths) {
    const value = getByPath(source, path);

    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }

  return undefined;
}

function readString(source: unknown, paths: string[], fallback = '') {
  const value = findFirstValue(source, paths);

  if (typeof value === 'string') {
    return value.trim() || fallback;
  }

  if (typeof value === 'number') {
    return String(value);
  }

  return fallback;
}

function readNumber(source: unknown, paths: string[], fallback = 0) {
  const value = findFirstValue(source, paths);

  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const numericValue = Number(value.replace(/[^\d.-]/g, ''));

    if (Number.isFinite(numericValue)) {
      return numericValue;
    }
  }

  return fallback;
}

function readBoolean(source: unknown, paths: string[], fallback = false) {
  const value = findFirstValue(source, paths);

  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }

  return fallback;
}

function formatCurrency(value: unknown, fallback = 'Rs. 0') {
  if (typeof value === 'string' && value.trim()) {
    return value.includes('Rs.') ? value : `Rs. ${value}`;
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return `Rs. ${new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
    }).format(value)}`;
  }

  return fallback;
}

function normalizePhone(value: string, fallback: string) {
  if (!value) {
    return fallback;
  }

  const digits = value.replace(/\D/g, '');

  if (digits.length === 10) {
    return `+91 ${digits}`;
  }

  return value;
}

function normalizeLoanStatus(value: string): LoanStatus {
  const normalizedValue = value.trim().toLowerCase();

  if (
    normalizedValue.includes('close') ||
    normalizedValue.includes('complete') ||
    normalizedValue.includes('paid')
  ) {
    return 'completed';
  }

  if (
    normalizedValue.includes('active') ||
    normalizedValue.includes('approve') ||
    normalizedValue.includes('disburs') ||
    normalizedValue.includes('running')
  ) {
    return 'active';
  }

  return 'pending';
}

function hasLoanLikeFields(record: UnknownRecord) {
  return [
    'loanAmount',
    'amount',
    'approvedAmount',
    'sanctionedAmount',
    'emi',
    'emiAmount',
    'loanNumber',
    'loanId',
  ].some((key) => key in record);
}

function getLoanRecords(source: unknown) {
  const root = asRecord(source);

  if (!root) {
    return [];
  }

  const arrayCandidates = [
    'loans',
    'loanDetails',
    'applications',
    'items',
    'records',
    'data.loans',
    'data.loanDetails',
    'applicant.loans',
  ];

  for (const candidatePath of arrayCandidates) {
    const records = asRecordArray(getByPath(root, candidatePath));

    if (records.length > 0) {
      return records;
    }
  }

  if (hasLoanLikeFields(root)) {
    return [root];
  }

  const nestedCandidates = ['loan', 'application', 'loanDetail'];

  for (const candidatePath of nestedCandidates) {
    const nestedRecord = asRecord(getByPath(root, candidatePath));

    if (nestedRecord && hasLoanLikeFields(nestedRecord)) {
      return [nestedRecord];
    }
  }

  return [];
}

function buildAddress(source: unknown, fallback: string) {
  const address = readString(source, ['address', 'permanentAddress', 'addressLine1']);

  if (address) {
    return address;
  }

  const parts = [
    readString(source, ['permanentAddress1', 'officeAddress1']),
    readString(source, ['permanentCity', 'officeCity']),
    readString(source, ['permanentState', 'officeState']),
    readString(source, ['permanentPinCode', 'officePinCode']),
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(', ') : fallback;
}

function buildCreditRating(score: number) {
  if (score >= 750) {
    return 'Excellent';
  }

  if (score >= 700) {
    return 'Good';
  }

  if (score >= 650) {
    return 'Fair';
  }

  return 'Building';
}

function buildProgress(record: UnknownRecord, status: LoanStatus, fallback: number) {
  const explicitProgress = readNumber(
    record,
    ['progress', 'paidProgress', 'repaymentProgress', 'percentPaid'],
    Number.NaN
  );

  if (Number.isFinite(explicitProgress)) {
    return explicitProgress > 1 ? Math.min(1, explicitProgress / 100) : Math.min(1, explicitProgress);
  }

  const totalInstallments = readNumber(record, ['totalEmi', 'totalInstallments'], 0);
  const paidInstallments = readNumber(record, ['paidEmi', 'paidInstallments', 'completedEmi'], 0);

  if (totalInstallments > 0 && paidInstallments >= 0) {
    return Math.min(1, paidInstallments / totalInstallments);
  }

  if (status === 'completed') {
    return 1;
  }

  if (status === 'pending') {
    return 0.1;
  }

  return fallback;
}

function normalizeLoan(record: UnknownRecord, index: number, fallbackLoan?: LoanSummary): LoanSummary {
  const status = normalizeLoanStatus(
    readString(record, ['status', 'loanStatus', 'applicationStatus'], fallbackLoan?.status ?? 'pending')
  );
  const fallbackOutstanding = fallbackLoan?.outstandingAmount ?? 'Rs. 0';
  const fallbackAmount = fallbackLoan?.amount ?? 'Rs. 0';
  const fallbackEmi = fallbackLoan?.emi ?? 'Rs. 0';

  return {
    id: readString(record, ['id', 'loanId', 'applicationId', 'loanNumber'], fallbackLoan?.id ?? `${index + 1}`),
    type: readString(
      record,
      ['type', 'loanType', 'productName', 'productType'],
      fallbackLoan?.type ?? 'Loan'
    ),
    amount: formatCurrency(
      findFirstValue(record, ['loanAmount', 'amount', 'approvedAmount', 'sanctionedAmount']),
      fallbackAmount
    ),
    status,
    emi: formatCurrency(findFirstValue(record, ['emi', 'emiAmount', 'monthlyEmi']), fallbackEmi),
    dueDate: readString(
      record,
      ['nextDueDate', 'dueDate', 'emiDueDate', 'nextPaymentDate'],
      fallbackLoan?.dueDate ?? 'Pending'
    ),
    loanNumber: readString(
      record,
      ['loanNumber', 'applicationNumber', 'referenceNumber', 'loanId'],
      fallbackLoan?.loanNumber ?? `LN${index + 1}`
    ),
    progress: buildProgress(record, status, fallbackLoan?.progress ?? 0.25),
    outstandingAmount: formatCurrency(
      findFirstValue(record, ['outstandingAmount', 'outstanding', 'remainingAmount', 'balanceAmount']),
      fallbackOutstanding
    ),
    nextDueAmount: formatCurrency(
      findFirstValue(record, ['nextDueAmount', 'dueAmount', 'emiAmount', 'monthlyEmi']),
      fallbackLoan?.nextDueAmount ?? fallbackEmi
    ),
    canPartPay: readBoolean(record, ['canPartPay', 'allowPartPay'], status === 'active'),
    canForeclose: readBoolean(record, ['canForeclose', 'allowForeclose'], status === 'active'),
  };
}

function buildUserProfile(source: unknown, fallbackUser: UserProfile): UserProfile {
  const application = getApplicationData();
  const record = asRecord(source) ?? {};
  const rawAadhaar =
    readString(record, ['aadhaar', 'aadhaarNumber'], application.aadhaar) || application.aadhaar;

  return {
    name:
      readString(record, ['fullName', 'name', 'applicantName', 'customerName']) ||
      getApplicantFullName() ||
      fallbackUser.name,
    phone: normalizePhone(
      readString(record, ['mobile', 'phone', 'contactNo', 'phoneNumber'], application.mobile),
      fallbackUser.phone
    ),
    email: readString(record, ['email', 'emailId'], application.email || fallbackUser.email),
    pan: readString(record, ['pan', 'panNumber'], application.panNumber || fallbackUser.pan),
    aadhaar: rawAadhaar ? getMaskedAadhaar(rawAadhaar) : fallbackUser.aadhaar,
    address: buildAddress(record, fallbackUser.address),
    profileImage: fallbackUser.profileImage,
  };
}

function buildCreditScore(source: unknown, fallbackScore: CreditScoreInfo): CreditScoreInfo {
  const score = readNumber(source, ['creditScore', 'cibilScore', 'score'], fallbackScore.score);

  return {
    score,
    maxScore: readNumber(source, ['maxScore', 'creditMaxScore'], fallbackScore.maxScore || 900),
    rating: buildCreditRating(score),
    description: fallbackScore.description,
  };
}

function buildBackendNotifications(loans: LoanSummary[], fallbackNotifications: NotificationItem[]) {
  const generatedNotifications = loans.slice(0, 3).map((loan, index) => {
    if (loan.status === 'completed') {
      return {
        id: `loan-complete-${loan.id}`,
        title: 'Loan Closed',
        message: `${loan.type} marked completed. Statement and repayment summary are ready to review.`,
        time: 'Recently',
        unread: true,
        actionLabel: 'Open loan',
        category: 'disbursal' as const,
      };
    }

    if (loan.status === 'pending') {
      return {
        id: `loan-pending-${loan.id}`,
        title: 'Application In Progress',
        message: `${loan.type} is still being processed. We will update you once the next stage is ready.`,
        time: 'Recently',
        unread: true,
        actionLabel: 'View dashboard',
        category: 'support' as const,
      };
    }

    return {
      id: `loan-repayment-${loan.id}`,
      title: index === 0 ? 'Repayment Reminder' : `${loan.type} Update`,
      message: `Upcoming amount ${loan.nextDueAmount} is scheduled for ${loan.dueDate}.`,
      time: 'Recently',
      unread: true,
      actionLabel: 'Repay now',
      category: 'repayment' as const,
    };
  });

  const mergedNotifications = [...generatedNotifications, ...fallbackNotifications].filter(
    (notification, index, list) => list.findIndex((item) => item.id === notification.id) === index
  );

  return mergedNotifications.map((notification) =>
    readNotificationIds.has(notification.id) ? { ...notification, unread: false } : notification
  );
}

async function fetchBackendSnapshot() {
  if (!shouldUseBackend()) {
    return null;
  }

  return fetchApplicantStatus();
}

export async function fetchDashboardData(): Promise<DashboardPayload> {
  const fallbackDashboard = await mockApi.fetchDashboardData();

  if (!shouldUseBackend()) {
    return fallbackDashboard;
  }

  try {
    const backendDashboard = await remoteApi.fetchDashboardData();

    return {
      ...fallbackDashboard,
      ...backendDashboard,
      user: buildUserProfile(backendDashboard.user, fallbackDashboard.user),
      creditScore: buildCreditScore(backendDashboard.creditScore, fallbackDashboard.creditScore),
      loans: Array.isArray(backendDashboard.loans) && backendDashboard.loans.length > 0
        ? backendDashboard.loans
        : fallbackDashboard.loans,
    };
  } catch {
    try {
      const snapshot = await fetchBackendSnapshot();

      if (!snapshot) {
        return fallbackDashboard;
      }

      const loanRecords = getLoanRecords(snapshot);
      const loans = loanRecords.length
        ? loanRecords.map((record, index) => normalizeLoan(record, index, fallbackDashboard.loans[index]))
        : fallbackDashboard.loans;

      return {
        ...fallbackDashboard,
        user: buildUserProfile(snapshot, fallbackDashboard.user),
        creditScore: buildCreditScore(snapshot, fallbackDashboard.creditScore),
        loans,
      };
    } catch {
      return fallbackDashboard;
    }
  }
}

export async function fetchLoanHistory(): Promise<LoanSummary[]> {
  const fallbackLoans = await mockApi.fetchLoanHistory();

  if (!shouldUseBackend()) {
    return fallbackLoans;
  }

  try {
    const backendLoans = await remoteApi.fetchLoanHistory();

    return Array.isArray(backendLoans) && backendLoans.length > 0 ? backendLoans : fallbackLoans;
  } catch {
    try {
      const snapshot = await fetchBackendSnapshot();
      const loanRecords = getLoanRecords(snapshot);

      return loanRecords.length
        ? loanRecords.map((record, index) => normalizeLoan(record, index, fallbackLoans[index]))
        : fallbackLoans;
    } catch {
      return fallbackLoans;
    }
  }
}

export async function fetchNotifications(): Promise<NotificationItem[]> {
  const fallbackNotifications = await mockApi.fetchNotifications();

  if (!shouldUseBackend()) {
    return buildBackendNotifications([], fallbackNotifications);
  }

  try {
    const backendNotifications = await remoteApi.fetchNotifications();
    const notifications = Array.isArray(backendNotifications) && backendNotifications.length > 0
      ? backendNotifications
      : buildBackendNotifications([], fallbackNotifications);

    return notifications.map((notification) =>
      readNotificationIds.has(notification.id) ? { ...notification, unread: false } : notification
    );
  } catch {
    try {
      const loans = await fetchLoanHistory();

      return buildBackendNotifications(loans, fallbackNotifications);
    } catch {
      return buildBackendNotifications([], fallbackNotifications);
    }
  }
}

export async function fetchUserProfile(): Promise<UserProfile> {
  const fallbackProfile = await mockApi.fetchUserProfile();

  if (!shouldUseBackend()) {
    return fallbackProfile;
  }

  try {
    const backendProfile = await remoteApi.fetchUserProfile();

    return buildUserProfile(backendProfile, fallbackProfile);
  } catch {
    try {
      const snapshot = await fetchBackendSnapshot();

      return snapshot ? buildUserProfile(snapshot, fallbackProfile) : fallbackProfile;
    } catch {
      return fallbackProfile;
    }
  }
}

export async function submitRepayment(input: {
  loanId: string;
  mode: 'partial' | 'full';
  amount: string;
}) {
  if (!shouldUseBackend()) {
    return mockApi.submitRepayment(input);
  }

  try {
    await createPaymentLink(input);
  } catch {
    // The core repayment endpoint should still proceed if payment-link generation is unavailable.
  }

  return remoteApi.submitRepayment(input);
}

export async function markNotificationRead(notificationId: string) {
  readNotificationIds.add(notificationId);

  if (!shouldUseBackend()) {
    return mockApi.markNotificationRead(notificationId);
  }

  return remoteApi.markNotificationRead(notificationId);
}
