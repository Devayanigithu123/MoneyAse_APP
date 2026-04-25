import type {
  DashboardPayload,
  LoanSummary,
  NotificationItem,
  UserProfile,
} from '@/src/types/domain';
import { apiRequest } from '@/src/services/apiClient';
import { apiEndpoints, apiMethods, withPathParams } from '@/src/services/apiConfig';

export async function fetchDashboardData() {
  return apiRequest<DashboardPayload>(apiEndpoints.dashboard);
}

export async function fetchLoanHistory() {
  return apiRequest<LoanSummary[]>(apiEndpoints.loanHistory);
}

export async function fetchNotifications() {
  return apiRequest<NotificationItem[]>(apiEndpoints.notifications);
}

export async function fetchUserProfile() {
  return apiRequest<UserProfile>(apiEndpoints.profile);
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
