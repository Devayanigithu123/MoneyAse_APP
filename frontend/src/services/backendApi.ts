import type { ApplicationData } from '@/src/store/applicationStore';
import { apiRequest, setRuntimeBearerToken } from '@/src/services/apiClient';
import { apiEndpoints, isRemoteApiConfigured, quessApplicantId } from '@/src/services/apiConfig';
import { getApplicationData } from '@/src/store/applicationStore';

type BackendObject = Record<string, unknown>;
type BackendPayload = BackendObject | null;

function asObject(value: unknown): BackendObject | null {
  return value && typeof value === 'object' ? (value as BackendObject) : null;
}

function nestedObject(payload: BackendPayload) {
  return asObject(payload?.data) ?? asObject(payload?.result) ?? asObject(payload?.payload);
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
  const id = payload?.id ?? payload?.applicantId ?? nested?.id ?? nested?.applicantId;

  if (typeof id === 'number') {
    return id;
  }

  if (typeof id === 'string' && /^\d+$/.test(id)) {
    return Number(id);
  }

  return null;
}

export function shouldUseBackend() {
  return isRemoteApiConfigured();
}

function ensureRuntimeBearerToken() {
  const application = getApplicationData();

  if (application.backendToken) {
    setRuntimeBearerToken(application.backendToken);
  }
}

export async function sendOtp(mobile: string) {
  if (!shouldUseBackend()) {
    return null;
  }

  return apiRequest<BackendPayload>(apiEndpoints.sendOtp, {
    method: 'POST',
    body: { mobile },
  });
}

export async function verifyOtp(input: { mobile: string; otp: string }) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  const payload = await apiRequest<BackendPayload>(apiEndpoints.verifyOtp, {
    method: 'POST',
    body: {
      mobile: input.mobile,
      otp: Number(input.otp),
    },
  });
  const token = getBackendToken(payload);

  if (token) {
    setRuntimeBearerToken(token);
  }

  return payload;
}

export async function createQuessApplicant(mobile: string) {
  if (!shouldUseBackend() || !quessApplicantId) {
    return null;
  }

  ensureRuntimeBearerToken();

  const payload = await apiRequest<BackendPayload>(apiEndpoints.createApplicant, {
    method: 'POST',
    body: {
      applicantId: quessApplicantId,
      contactNo: mobile,
    },
  });
  const token = getBackendToken(payload);

  if (token) {
    setRuntimeBearerToken(token);
  }

  return payload;
}

export async function submitQuessApplicant(application: ApplicationData) {
  if (!shouldUseBackend() || !application.backendApplicantId) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.submitApplicant, {
    method: 'POST',
    body: {
      id: application.backendApplicantId,
      formData: {
        officeAddress1: application.officeAddressLine1,
        officeCity: application.officeCity,
        officeState: application.officeState,
        officePinCode: application.officePincode,
        permanentAddress1: application.permanentAddressLine1,
        permanentCity: application.permanentCity,
        permanentState: application.permanentState,
        permanentPinCode: application.permanentPincode,
        aadhaarNumber: application.aadhaar,
        ipAddress: '0.0.0.0',
        emailId: application.email,
      },
    },
  });
}

export async function verifyPan(input: { panNumber: string; name: string }) {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.verifyPan, {
    method: 'POST',
    body: input,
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
  });
}

export async function fetchApplicantStatus() {
  if (!shouldUseBackend()) {
    return null;
  }

  ensureRuntimeBearerToken();

  return apiRequest<BackendPayload>(apiEndpoints.getApplicantStatus, {
    method: 'GET',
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
      applicantCode: quessApplicantId || String(application.backendApplicantId ?? ''),
      userId: application.backendApplicantId ?? 0,
      amount: input.amount,
      mode: input.mode,
    },
  });
}
