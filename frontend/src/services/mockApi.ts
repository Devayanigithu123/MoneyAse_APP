import type {
  DashboardPayload,
  LoanSummary,
  NotificationItem,
  UserProfile,
} from '@/src/types/domain';

let profile: UserProfile = {
  name: 'Rajesh Kumar',
  phone: '+91 98765 43210',
  email: 'rajesh.kumar@example.com',
  pan: 'ABCDE1234F',
  aadhaar: 'XXXX XXXX 4904',
  address: '345 1st Cross, Bengaluru, Karnataka - 560064',
  profileImage: null,
};

let loans: LoanSummary[] = [
  {
    id: '1',
    type: 'Personal Loan',
    amount: 'Rs. 2,50,000',
    status: 'active',
    emi: 'Rs. 8,450',
    dueDate: '05 May 2026',
    loanNumber: 'PL2024001234',
    progress: 0.35,
    outstandingAmount: 'Rs. 1,62,500',
    nextDueAmount: 'Rs. 8,450',
    canPartPay: true,
    canForeclose: true,
  },
  {
    id: '2',
    type: 'Home Loan',
    amount: 'Rs. 45,00,000',
    status: 'active',
    emi: 'Rs. 35,200',
    dueDate: '10 May 2026',
    loanNumber: 'HL2023005678',
    progress: 0.15,
    outstandingAmount: 'Rs. 41,10,000',
    nextDueAmount: 'Rs. 35,200',
    canPartPay: true,
    canForeclose: false,
  },
  {
    id: '3',
    type: 'Car Loan',
    amount: 'Rs. 8,00,000',
    status: 'completed',
    emi: 'Rs. 0',
    dueDate: 'Completed',
    loanNumber: 'CL2022009876',
    progress: 1,
    outstandingAmount: 'Rs. 0',
    nextDueAmount: 'Rs. 0',
    canPartPay: false,
    canForeclose: false,
  },
];

let notifications: NotificationItem[] = [
  {
    id: '1',
    title: 'Disbursal Update',
    message: 'Your personal loan disbursal of Rs. 2,50,000 has been initiated successfully.',
    time: 'Just now',
    unread: true,
    actionLabel: 'View dashboard',
    category: 'disbursal',
  },
  {
    id: '2',
    title: 'Repayment Reminder',
    message: 'Your next EMI of Rs. 8,450 is scheduled for 05 May 2026. You can also make a partial payment.',
    time: '10 mins ago',
    unread: true,
    actionLabel: 'Repay now',
    category: 'repayment',
  },
  {
    id: '3',
    title: 'Profile Check',
    message: 'KYC status is valid. Review your account details before your next disbursal cycle.',
    time: 'Today',
    unread: false,
    actionLabel: 'Open profile',
    category: 'support',
  },
];

const dashboardPayload: DashboardPayload = {
  user: profile,
  creditScore: {
    score: 750,
    maxScore: 900,
    rating: 'Excellent',
    description: 'Strong repayment behavior keeps you eligible for premium and quick-disbursal offers.',
  },
  banners: [
    {
      id: '1',
      title: 'Salary Advance',
      subtitle: 'Access part of your salary before payday',
      description: 'Fast approval, verified KYC, and flexible repayment options directly inside the app.',
      cta: 'Apply now',
      tone: 'primary',
    },
    {
      id: '2',
      title: 'Repay Smarter',
      subtitle: 'Use partial payments to reduce upcoming EMIs',
      description: 'Make an extra contribution toward the principal and close the loan faster.',
      cta: 'Repay now',
      tone: 'accent',
    },
    {
      id: '3',
      title: 'Trusted Alerts',
      subtitle: 'Stay updated with approval, due date, and support notifications',
      description: 'Notification-ready flows help users stay on track without missing repayment events.',
      cta: 'View alerts',
      tone: 'success',
    },
  ],
  products: [
    { id: '1', name: 'Salary Advance', icon: 'wallet-outline', description: 'Early salary access', tone: 'primary' },
    { id: '2', name: 'Flexible EMI', icon: 'calendar-outline', description: 'Part-pay or complete', tone: 'success' },
    { id: '3', name: 'Credit Shield', icon: 'shield-checkmark-outline', description: 'Protect repayments', tone: 'accent' },
    { id: '4', name: 'Personal Loan', icon: 'cash-outline', description: 'Quick approval', tone: 'primary' },
  ],
  loans,
};

function delay<T>(value: T, ms = 220) {
  return new Promise<T>((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function fetchDashboardData() {
  dashboardPayload.user = profile;
  dashboardPayload.loans = loans;
  return delay(clone(dashboardPayload));
}

export async function fetchLoanHistory() {
  return delay(clone(loans));
}

export async function fetchNotifications() {
  return delay(clone(notifications));
}

export async function fetchUserProfile() {
  return delay(clone(profile));
}

export async function submitRepayment(input: {
  loanId: string;
  mode: 'partial' | 'full';
  amount: string;
}) {
  loans = loans.map((loan) => {
    if (loan.id !== input.loanId) {
      return loan;
    }

    if (input.mode === 'full') {
      return {
        ...loan,
        status: 'completed',
        progress: 1,
        emi: 'Rs. 0',
        dueDate: 'Completed',
        outstandingAmount: 'Rs. 0',
        nextDueAmount: 'Rs. 0',
        canPartPay: false,
        canForeclose: false,
      };
    }

    const progress = Math.min(1, loan.progress + 0.08);

    return {
      ...loan,
      progress,
      outstandingAmount: progress >= 1 ? 'Rs. 0' : loan.outstandingAmount,
    };
  });

  notifications = [
    {
      id: `${Date.now()}`,
      title: input.mode === 'full' ? 'Loan Closure Initiated' : 'Partial Payment Scheduled',
      message:
        input.mode === 'full'
          ? `Your full repayment request for ${input.amount} has been submitted.`
          : `Your partial repayment request for ${input.amount} has been scheduled successfully.`,
      time: 'Just now',
      unread: true,
      actionLabel: 'View loan',
      category: 'repayment',
    },
    ...notifications,
  ];

  return delay({ ok: true });
}

export async function markNotificationRead(notificationId: string) {
  notifications = notifications.map((item) =>
    item.id === notificationId ? { ...item, unread: false } : item
  );

  return delay({ ok: true });
}
