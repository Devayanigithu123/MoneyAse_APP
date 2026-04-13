export const MOCK_USER = {
  name: 'Rajesh Kumar',
  phone: '+91 98765 43210',
  email: 'rajesh.kumar@example.com',
  pan: 'ABCDE1234F',
  aadhaar: 'XXXX XXXX 4904',
  address: '345 1st Cross, Bengaluru, Karnataka - 560064',
  creditScore: 750,
  profileImage: null,
};

export const ONBOARDING_SLIDES = [
  {
    id: '1',
    icon: 'cash-outline',
    title: 'Quick Loans',
    description: 'Get instant loans with minimal documentation. Quick approval in just 24 hours.',
  },
  {
    id: '2',
    icon: 'shield-checkmark-outline',
    title: '100% Secure',
    description: 'Your data is safe with us. Bank-level security and encryption.',
  },
  {
    id: '3',
    icon: 'people-outline',
    title: 'Trusted by Millions',
    description: 'Join 10M+ happy customers across India. Rated 4.8 stars.',
  },
];

export const ACHIEVEMENTS_DATA = [
  { icon: 'people', number: '10M+', label: 'Customer' },
  { icon: 'cash', number: '0 Cr+', label: 'Disbursal' },
  { icon: 'business', number: '3+', label: 'Lending Partner' },
  { icon: 'star', number: '500+', label: 'Partner' },
];

export const MOCK_BANNERS = [
  {
    id: '1',
    title: 'Salary Advance',
    subtitle: 'Access your earned salary before payday',
    description: 'Fast approval with easy repayment tracking',
    color: '#2563EB',
  },
];

export const MOCK_PRODUCTS = [
  {
    id: '1',
    name: 'Salary Advance',
    icon: 'wallet-outline',
    description: 'Get instant cash',
    color: '#3B82F6',
  },
  {
    id: '2',
    name: 'EMI',
    icon: 'calendar-outline',
    description: 'Easy payments',
    color: '#10B981',
  },
  {
    id: '3',
    name: 'Insurance',
    icon: 'shield-checkmark-outline',
    description: 'Full protection',
    color: '#EF4444',
  },
  {
    id: '4',
    name: 'Loan Against Property',
    icon: 'business-outline',
    description: 'High loan value',
    color: '#F59E0B',
  },
  {
    id: '5',
    name: 'Personal Loan',
    icon: 'cash-outline',
    description: 'Quick approval',
    color: '#8B5CF6',
  },
  {
    id: '6',
    name: 'Credit Card',
    icon: 'card-outline',
    description: 'Instant apply',
    color: '#06B6D4',
  },
];

export const MOCK_LOANS = [
  {
    id: '1',
    type: 'Personal Loan',
    amount: 'Rs. 2,50,000',
    status: 'active',
    emi: 'Rs. 8,450',
    dueDate: '05 Aug 2025',
    loanNumber: 'PL2024001234',
    progress: 0.35,
  },
  {
    id: '2',
    type: 'Home Loan',
    amount: 'Rs. 45,00,000',
    status: 'active',
    emi: 'Rs. 35,200',
    dueDate: '10 Aug 2025',
    loanNumber: 'HL2023005678',
    progress: 0.15,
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
  },
];

export const CREDIT_SCORE_INFO = {
  score: 750,
  maxScore: 900,
  rating: 'Excellent',
  color: '#10B981',
  description: 'Your credit score is excellent! You are eligible for premium loans.',
};

export const MOCK_NOTIFICATIONS = [
  {
    id: '1',
    title: 'Disbursal Update',
    message: 'Your personal loan disbursal of Rs. 2,50,000 has been initiated successfully.',
    time: 'Just now',
    unread: true,
  },
  {
    id: '2',
    title: 'Bank Credit In Progress',
    message: 'The amount is being processed to your registered bank account and should reflect shortly.',
    time: '10 mins ago',
    unread: true,
  },
  {
    id: '3',
    title: 'Repayment Reminder',
    message: 'Your next EMI is scheduled for 05 Aug 2025. You can review the schedule in Current Loan.',
    time: 'Today',
    unread: false,
  },
];
