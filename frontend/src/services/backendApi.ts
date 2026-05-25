import type { ApplicationData } from '@/src/store/applicationStore';
import { ApiError, apiRequest, setRuntimeBearerToken } from '@/src/services/apiClient';
import { apiEndpoints, isRemoteApiConfigured, quessApplicantId } from '@/src/services/apiConfig';
import { getApplicationData } from '@/src/store/applicationStore';

type BackendObject = Record<string, unknown>;
type BackendPayload = BackendObject | null;
const DEV_QUESS_BACKEND_APPLICANT_ID = 2963;
const QUESS_CLIENT_SUFFIX = 'Y2xpZW50';
const IP_LOOKUP_URL = 'https://api.ipify.org?format=json';
const FALLBACK_IP_ADDRESS = '0.0.0.0';
const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function asObject(value: unknown): BackendObject | null {
  return value && typeof value === 'object' ? (value as BackendObject) : null;
}

function nestedObject(payload: BackendPayload) {
  return asObject(payload?.data) ?? asObject(payload?.result) ?? asObject(payload?.payload);
}

function parseJwtPayload(token: string) {
  const payloadSegment = token.split('.')[1];

  if (!payloadSegment) {
    return null;
  }

  try {
    const normalized = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const decoded =
      typeof atob === 'function'
        ? atob(padded)
        : String.fromCharCode(...base64ToByteArray(padded));

    return JSON.parse(decoded) as BackendObject;
  } catch {
    return null;
  }
}

function normalizeBase64Image(value: string) {
  return value.includes(',') ? value.split(',').pop() ?? value : value;
}

export function createQuessApplicantCode(mobile: string) {
  const mobileDigits = mobile.replace(/\D/g, '');
  const lastFourDigits = mobileDigits.slice(-4) || '0000';
  const timestampSegment = Date.now().toString(36);
  const randomSegment = Math.random().toString(36).slice(2, 6);

  return `ma${timestampSegment}${lastFourDigits}${randomSegment}$${QUESS_CLIENT_SUFFIX}`;
}

/** Accept standard and URL-safe base64 from cameras / image libraries before manual decode. */
function sanitizeBase64ForDecode(value: string) {
  let sanitized = normalizeBase64Image(value).replace(/\s/g, '');
  if (/[-_]/.test(sanitized)) {
    sanitized = sanitized.replace(/-/g, '+').replace(/_/g, '/');
  }
  sanitized = sanitized.replace(/=+$/, '');
  return sanitized;
}

function base64ToByteArray(value: string) {
  const sanitized = sanitizeBase64ForDecode(value);
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;

  for (const character of sanitized) {
    const nextValue = BASE64_ALPHABET.indexOf(character);

    if (nextValue === -1) {
      throw new Error('Selfie image data is invalid. Please retake the photo.');
    }

    buffer = (buffer << 6) | nextValue;
    bits += 6;

    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }

  return bytes;
}

export function getBackendToken(payload: BackendPayload) {
  const nested = nestedObject(payload);
  const token =
    payload?.token ??
    payload?.accessToken ??
    payload?.authToken ??
    nested?.token ??
    nested?.accessToken ??
    nested?.authToken;

  return typeof token === 'string' ? token : null;
}

export function getBackendApplicantId(payload: BackendPayload) {
  const nested = nestedObject(payload);
  const token = getBackendToken(payload);
  const tokenPayload = token ? parseJwtPayload(token) : null;
  const id = payload?.id ?? payload?.applicantId ?? nested?.id ?? nested?.applicantId;

  if (typeof id === 'number') {
    return id;
  }

  if (typeof id === 'string' && /^\d+$/.test(id)) {
    return Number(id);
  }

  const tokenApplicantId = tokenPayload?.applicantId;

  if (typeof tokenApplicantId === 'number') {
    return tokenApplicantId;
  }

  if (typeof tokenApplicantId === 'string' && /^\d+$/.test(tokenApplicantId)) {
    return Number(tokenApplicantId);
  }

  return null;
}

export function shouldUseBackend() {
  return isRemoteApiConfigured();
}

function assertBackendSuccess(payload: BackendPayload) {
  const nested = nestedObject(payload);

  if (payload?.success === false || nested?.success === false) {
    const message =
      typeof payload?.message === 'string'
        ? payload.message
        : typeof nested?.message === 'string'
          ? nested.message
          : 'Request failed. Please try again.';
    throw new Error(message);
  }
}

function isDuplicateApplicantMessage(message: string) {
  const normalizedMessage = message.toLowerCase();

  return (
    normalizedMessage.includes('already exists') ||
    normalizedMessage.includes('already processed') ||
    normalizedMessage.includes('already completed') ||
    normalizedMessage.includes('already in process') ||
    normalizedMessage.includes('application in process')
  );
}

function ensureRuntimeBearerToken() {
  const application = getApplicationData();

  if (application.backendToken) {
    setRuntimeBearerToken(application.backendToken);
  }
}

async function getDynamicIpAddress() {
  try {
    const response = await Promise.race([
      fetch(IP_LOOKUP_URL),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('IP lookup timed out')), 5000);
      }),
    ]);
    const payload = await response.json();
    const ipAddress = typeof payload?.ip === 'string' ? payload.ip.trim() : '';

    return ipAddress || FALLBACK_IP_ADDRESS;
  } catch {
    return FALLBACK_IP_ADDRESS;
  }
}

export async function sendOtp(mobile: string) {
  if (!shouldUseBackend()) {
    return null;
  }

  const payload = await apiRequest<BackendPayload>(apiEndpoints.sendOtp, {
    method: 'POST',
    body: { mobile },
    skipAuth: true,
    captureToken: false,
    requireAuth: false,
  });
  assertBackendSuccess(payload);

  return payload;
}

export async function verifyOtp(input: { mobile: string; otp: string }) {
  if (!shouldUseBackend()) {
    return null;
  }

  const payload = await apiRequest<BackendPayload>(apiEndpoints.verifyOtp, {
    method: 'POST',
    body: {
      mobile: input.mobile,
      otp: Number(input.otp),
    },
    skipAuth: true,
    captureToken: true,
    requireAuth: false,
  });
  assertBackendSuccess(payload);

  return payload;
}

export async function createQuessApplicant(mobile: string, applicantCode?: string) {
  if (!shouldUseBackend()) {
    return null;
  }

  const nextApplicantCode = applicantCode || createQuessApplicantCode(mobile);
  let payload: BackendPayload;
  let duplicateApplicantFound = false;

  try {
    payload = await apiRequest<BackendPayload>(apiEndpoints.createApplicant, {
      method: 'POST',
      body: {
        applicantId: nextApplicantCode,
        contactNo: mobile,
      },
      skipAuth: true,
      captureToken: true,
      requireAuth: false,
      unwrap: false,
    });
  } catch (error) {
    if (error instanceof ApiError && isDuplicateApplicantMessage(error.message)) {
      payload = asObject(error.payload) ?? { success: false, message: error.message };
      duplicateApplicantFound = true;
    } else {
      throw error;
    }
  }

  if (!duplicateApplicantFound && !getBackendToken(payload)) {
    assertBackendSuccess(payload);
  }

  const token = getBackendToken(payload);

  if (token) {
    setRuntimeBearerToken(token);
  }

  return payload;
}

export async function submitQuessApplicant(application: ApplicationData) {
  if (!shouldUseBackend()) {
    return null;
  }

  const applicantId = application.backendApplicantId ?? DEV_QUESS_BACKEND_APPLICANT_ID;

  if (!applicantId) {
    throw new Error('Applicant id is missing. Please start the application again.');
  }

  ensureRuntimeBearerToken();
  const ipAddress = await getDynamicIpAddress();

  const payload = await apiRequest<BackendPayload>(apiEndpoints.submitApplicant, {
    method: 'POST',
    body: {
      id: applicantId,
      formData: {
        officeAddress1: application.officeAddressLine1.trim(),
        officeCity: application.officeCity.trim(),
        officeState: application.officeState.trim(),
        officePinCode: application.officePincode.trim(),
        permanentAddress1: application.permanentAddressLine1.trim(),
        permanentCity: application.permanentCity.trim(),
        permanentState: application.permanentState.trim(),
        permanentPinCode: application.permanentPincode.trim(),
        aadhaarNumber: application.aadhaar.trim(),
        ipAddress,
        emailId: application.email.trim(),
      },
    },
    requireAuth: false,
    sendAuth: true,
  });
  assertBackendSuccess(payload);

  return payload;
}

export async function initDigilocker(input?: { callbackUrl?: string }) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  const payload = await apiRequest<BackendPayload>(apiEndpoints.digilockerInit, {
    method: 'POST',
    body: input?.callbackUrl
      ? {
          callbackUrl: input.callbackUrl,
          redirectUrl: input.callbackUrl,
          returnUrl: input.callbackUrl,
        }
      : {},
    requireAuth: false,
    sendAuth: true,
    unwrap: false,
  });
  assertBackendSuccess(payload);

  return payload;
}

export async function verifyPan(input?: { panNumber: string; name: string }) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.verifyPan, {
    method: 'POST',
    body: input ?? {},
    requireAuth: false,
    sendAuth: true,
    unwrap: false,
  });
}

export async function generateQuessAgreement() {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.quessGenerateAgreement, {
    method: 'POST',
    body: {},
    requireAuth: false,
    sendAuth: true,
    unwrap: false,
  });
}

export async function generateQuessAgreementOtp() {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.quessGenerateOtp, {
    method: 'POST',
    body: {},
    requireAuth: false,
    sendAuth: true,
    unwrap: false,
  });
}

export async function verifyQuessAgreementOtp(otp: string | number) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.quessVerifyOtp, {
    method: 'POST',
    body: { otp: Number(otp) },
    requireAuth: false,
    sendAuth: true,
    captureToken: true,
    unwrap: false,
  });
}

export async function fetchQuessLoanDetailsFull() {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.quessLoanDetailsFull, {
    method: 'POST',
    body: {},
    requireAuth: false,
    sendAuth: true,
    unwrap: false,
  });
}

export async function completeQuessAgreementDisbursementFlow(otp = '12121') {
  if (!shouldUseBackend()) {
    return null;
  }

  await generateQuessAgreement();
  await generateQuessAgreementOtp();
  await verifyQuessAgreementOtp(otp);

  try {
    return await fetchQuessLoanDetailsFull();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (
      message.includes('Cannot POST') ||
      message.includes('Route not found') ||
      message.includes('get-loan-details-full')
    ) {
      console.warn('Loan details refresh skipped after agreement:', message);
      return null;
    }

    throw error;
  }
}

export async function faceMatch(file: string) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.faceMatch, {
    method: 'POST',
    body: { file: base64ToByteArray(file) },
    requireAuth: false,
    sendAuth: true,
    unwrap: false,
  });
}

export async function checkLiveness(file: string) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.checkLiveness, {
    method: 'POST',
    body: { file: base64ToByteArray(file) },
    requireAuth: false,
    sendAuth: true,
    unwrap: false,
  });
}

export async function applyEmi(totalEmi = 3) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.emiApply, {
    method: 'POST',
    body: { totalEmi },
    requireAuth: false,
    sendAuth: true,
  });
}

export async function fetchApplicantStatus(options?: { timeoutMs?: number }) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.getApplicantStatus, {
    method: 'GET',
    requireAuth: false,
    sendAuth: true,
    timeoutMs: options?.timeoutMs,
  });
}

export async function createPaymentLink(input: {
  loanId: string;
  mode: 'partial' | 'full';
  amount: string;
}) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  const application = getApplicationData();

  return apiRequest<BackendPayload>(apiEndpoints.paymentLink, {
    method: 'POST',
    body: {
      loanId: input.loanId,
      applicantCode:
        application.backendApplicantCode ||
        quessApplicantId ||
        String(application.backendApplicantId ?? ''),
      userId: application.backendApplicantId ?? 0,
      amount: input.amount,
      mode: input.mode,
    },
    requireAuth: false,
    sendAuth: true,
  });
}
