export type LoanStatus = 'active' | 'completed' | 'pending';

export type LoanSummary = {
  id: string;
  type: string;
  amount: string;
  status: LoanStatus;
  emi: string;
  dueDate: string;
  loanNumber: string;
  progress: number;
  outstandingAmount: string;
  nextDueAmount: string;
  canPartPay: boolean;
  canForeclose: boolean;
};

export type ProductCard = {
  id: string;
  name: string;
  icon: string;
  description: string;
  tone: 'primary' | 'accent' | 'success';
};

export type PromotionalBanner = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  tone: 'primary' | 'accent' | 'success';
};

export type CreditScoreInfo = {
  score: number;
  maxScore: number;
  rating: string;
  description: string;
};

export type UserProfile = {
  name: string;
  phone: string;
  email: string;
  pan: string;
  aadhaar: string;
  address: string;
  profileImage: string | null;
};

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  actionLabel?: string;
  category: 'repayment' | 'disbursal' | 'offer' | 'support';
};

export type DashboardPayload = {
  user: UserProfile;
  creditScore: CreditScoreInfo;
  banners: PromotionalBanner[];
  products: ProductCard[];
  loans: LoanSummary[];
};
