import type {
  DashboardPayload,
  LoanSummary,
  NotificationItem,
  UserProfile,
} from '@/src/types/domain';
import { apiRequest } from '@/src/services/apiClient';
import { apiEndpoints, apiMethods, withPathParams } from '@/src/services/apiConfig';

const DASHBOARD_TIMEOUT_MS = 3500;

export async function fetchDashboardData() {
  return apiRequest<DashboardPayload>(apiEndpoints.dashboard, {
    timeoutMs: DASHBOARD_TIMEOUT_MS,
  });
}

export async function fetchLoanHistory() {
  return apiRequest<LoanSummary[]>(apiEndpoints.loanHistory, {
    timeoutMs: DASHBOARD_TIMEOUT_MS,
  });
}

export async function fetchNotifications() {
  return apiRequest<NotificationItem[]>(apiEndpoints.notifications, {
    timeoutMs: DASHBOARD_TIMEOUT_MS,
  });
}

export async function fetchUserProfile() {
  return apiRequest<UserProfile>(apiEndpoints.profile, {
    timeoutMs: DASHBOARD_TIMEOUT_MS,
  });
}

export async function submitRepayment(input: {
  loanId: string;
  mode: 'partial' | 'full';
  amount: string;
}) {
  return apiRequest<{ ok: boolean }>(apiEndpoints.repayment, {
    method: apiMethods.repayment,
    body: input,
  });
}

export async function markNotificationRead(notificationId: string) {
  const path = withPathParams(apiEndpoints.markNotificationRead, { id: notificationId });
  const pathUsesIdParam = path !== apiEndpoints.markNotificationRead;

  return apiRequest<{ ok: boolean }>(path, {
    method: apiMethods.markNotificationRead,
    body: pathUsesIdParam ? undefined : { notificationId },
  });
}
