import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchDashboardData,
  fetchLoanHistory,
  fetchNotifications,
  fetchUserProfile,
  markNotificationRead,
  submitRepayment,
} from '@/src/services/api';

export function useDashboardData() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardData,
    staleTime: 1000 * 60 * 5,
  });
}

export function useLoanHistoryData() {
  return useQuery({
    queryKey: ['loan-history'],
    queryFn: fetchLoanHistory,
    staleTime: 1000 * 60 * 5,
  });
}

export function useNotificationsData() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
    staleTime: 1000 * 60 * 2,
  });
}

export function useUserProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: fetchUserProfile,
    staleTime: 1000 * 60 * 10,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useRepaymentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitRepayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['loan-history'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
