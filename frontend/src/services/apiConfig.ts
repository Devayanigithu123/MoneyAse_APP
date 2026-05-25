type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

function trimTrailingSlashes(value: string) {
  return value.replace(/\/+$/, '');
}

function normalizePath(value: string) {
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  return value.startsWith('/') ? value : `/${value}`;
}

function readEnv(name: string, fallback = '') {
  return process.env[name] ?? fallback;
}

function readMethod(name: string, fallback: HttpMethod): HttpMethod {
  const value = readEnv(name, fallback).toUpperCase();
  const allowedMethods: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

  return allowedMethods.includes(value as HttpMethod) ? (value as HttpMethod) : fallback;
}

export const apiBaseUrl = trimTrailingSlashes(readEnv('EXPO_PUBLIC_API_BASE_URL', 'https://devapi.moneyase.in'));
export const apiKey = readEnv('EXPO_PUBLIC_API_KEY', 'sdfsdf3234324sfsdfsdfds2342332');
export const apiBearerToken = readEnv('EXPO_PUBLIC_API_BEARER_TOKEN');
export const quessApplicantId = readEnv('EXPO_PUBLIC_QUESS_APPLICANT_ID');

export const apiEndpoints = {
  dashboard: normalizePath(readEnv('EXPO_PUBLIC_API_DASHBOARD_PATH', '/api/dashboard')),
  loanHistory: normalizePath(readEnv('EXPO_PUBLIC_API_LOAN_HISTORY_PATH', '/api/loans')),
  notifications: normalizePath(readEnv('EXPO_PUBLIC_API_NOTIFICATIONS_PATH', '/api/notifications')),
  profile: normalizePath(readEnv('EXPO_PUBLIC_API_PROFILE_PATH', '/api/profile')),
  repayment: normalizePath(readEnv('EXPO_PUBLIC_API_REPAYMENT_PATH', '/api/repayments')),
  markNotificationRead: normalizePath(
    readEnv('EXPO_PUBLIC_API_MARK_NOTIFICATION_READ_PATH', '/api/notifications/:id/read')
  ),
  sendOtp: normalizePath(readEnv('EXPO_PUBLIC_API_SEND_OTP_PATH', '/api/auth/send-otp')),
  verifyOtp: normalizePath(readEnv('EXPO_PUBLIC_API_VERIFY_OTP_PATH', '/api/auth/verify-otp')),
  createApplicant: normalizePath(
    readEnv('EXPO_PUBLIC_API_CREATE_APPLICANT_PATH', '/api/quess-emi/create-applicant')
  ),
  submitApplicant: normalizePath(
    readEnv('EXPO_PUBLIC_API_SUBMIT_APPLICANT_PATH', '/api/quess-emi/submit-applicant')
  ),
  digilockerInit: normalizePath(
    readEnv('EXPO_PUBLIC_API_DIGILOCKER_INIT_PATH', '/api/quess-emi/digilocker/init')
  ),
  digilockerCallback: normalizePath(
    readEnv(
      'EXPO_PUBLIC_API_DIGILOCKER_CALLBACK_URL',
      'https://devapi.moneyase.in/api/quess-emi/digilocker/callback?gateway=production&type=digilocker'
    )
  ),
  verifyPan: normalizePath(readEnv('EXPO_PUBLIC_API_VERIFY_PAN_PATH', '/api/quess-emi/verify-pan')),
  quessGenerateAgreement: normalizePath(
    readEnv('EXPO_PUBLIC_API_QUESS_GENERATE_AGREEMENT_PATH', '/api/quess-emi/quess-generate-aggrement')
  ),
  quessGenerateOtp: normalizePath(
    readEnv('EXPO_PUBLIC_API_QUESS_GENERATE_OTP_PATH', '/api/quess-emi/generate-otp')
  ),
  quessVerifyOtp: normalizePath(
    readEnv('EXPO_PUBLIC_API_QUESS_VERIFY_OTP_PATH', '/api/quess-emi/verify-otp')
  ),
  quessLoanDetailsFull: normalizePath(
    readEnv('EXPO_PUBLIC_API_QUESS_LOAN_DETAILS_FULL_PATH', '/api/quess-emi/get-loan-details-full')
  ),
  emiCalculate: normalizePath(readEnv('EXPO_PUBLIC_API_EMI_CALCULATE_PATH', '/api/quess-emi/calculate')),
  emiApply: normalizePath(readEnv('EXPO_PUBLIC_API_EMI_APPLY_PATH', '/api/quess-emi/apply')),
  getApplicantStatus: normalizePath(
    readEnv('EXPO_PUBLIC_API_GET_APPLICANT_STATUS_PATH', '/api/quess-emi/get-applicant-status')
  ),
  paymentLink: normalizePath(readEnv('EXPO_PUBLIC_API_PAYMENT_LINK_PATH', '/quess/create-payment-link')),
  faceMatch: normalizePath(readEnv('EXPO_PUBLIC_API_FACE_MATCH_PATH', '/api/quess-emi/face-match')),
  checkLiveness: normalizePath(
    readEnv('EXPO_PUBLIC_API_CHECK_LIVENESS_PATH', '/api/quess-emi/check-liveness')
  ),
};

export const apiMethods = {
  repayment: readMethod('EXPO_PUBLIC_API_REPAYMENT_METHOD', 'POST'),
  markNotificationRead: readMethod('EXPO_PUBLIC_API_MARK_NOTIFICATION_READ_METHOD', 'PATCH'),
};

export function isRemoteApiConfigured() {
  return apiBaseUrl.length > 0 && !apiBaseUrl.includes('YOUR_BACKEND_PORT');
}

export function buildAbsoluteApiUrl(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

export function buildDigilockerCallbackUrl(returnUrl: string) {
  const callbackUrl = new URL(buildAbsoluteApiUrl(apiEndpoints.digilockerCallback));
  callbackUrl.searchParams.set('returnUrl', returnUrl);

  return callbackUrl.toString();
}

export function withPathParams(path: string, params: Record<string, string>) {
  return Object.entries(params).reduce(
    (currentPath, [key, value]) => currentPath.replace(`:${key}`, encodeURIComponent(value)),
    path
  );
}
