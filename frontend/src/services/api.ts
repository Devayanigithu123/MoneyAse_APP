import * as mockApi from '@/src/services/mockApi';

const activeApi = mockApi;

export const fetchDashboardData = activeApi.fetchDashboardData;
export const fetchLoanHistory = activeApi.fetchLoanHistory;
export const fetchNotifications = activeApi.fetchNotifications;
export const fetchUserProfile = activeApi.fetchUserProfile;
export const submitRepayment = activeApi.submitRepayment;
export const markNotificationRead = activeApi.markNotificationRead;
