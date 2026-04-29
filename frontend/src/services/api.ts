import * as mockApi from '@/src/services/mockApi';
import * as integratedApi from '@/src/services/integratedApi';
import { isRemoteApiConfigured } from '@/src/services/apiConfig';

const activeApi = isRemoteApiConfigured() ? integratedApi : mockApi;

export const fetchDashboardData = activeApi.fetchDashboardData;
export const fetchLoanHistory = activeApi.fetchLoanHistory;
export const fetchNotifications = activeApi.fetchNotifications;
export const fetchUserProfile = activeApi.fetchUserProfile;
export const submitRepayment = activeApi.submitRepayment;
export const markNotificationRead = activeApi.markNotificationRead;
