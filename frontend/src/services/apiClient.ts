import { apiBaseUrl, apiBearerToken, apiKey } from '@/src/services/apiConfig';
import { getApplicationData, updateApplicationData } from '@/src/store/applicationStore';

type RequestBody = Record<string, unknown> | unknown[] | string | number | boolean | null;

type ApiEnvelope<T> = {
  data?: T;
  result?: T;
  payload?: T;
};

const DEFAULT_API_TIMEOUT_MS = 12000;

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

let runtimeBearerToken = '';

export function setRuntimeBearerToken(token: string | null | undefined) {
  runtimeBearerToken = token ?? '';
}

function asObject(value: unknown) {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

function readPayloadMessage(payload: unknown): string | null {
  if (typeof payload === 'string' && payload.trim()) {
    return payload.trim();
  }

  const root = asObject(payload);
  const nested = asObject(root?.data) ?? asObject(root?.result) ?? asObject(root?.payload);
  const message =
    root?.message ??
    nested?.message ??
    root?.error ??
    nested?.error ??
    root?.errorMessage ??
    nested?.errorMessage;

  return typeof message === 'string' && message.trim() ? message.trim() : null;
}

function getSavedBearerToken() {
  return runtimeBearerToken || getApplicationData().backendToken || apiBearerToken;
}

function extractBearerToken(payload: unknown) {
  const root = asObject(payload);
  const nested = asObject(root?.data) ?? asObject(root?.result) ?? asObject(root?.payload);
  const token =
    root?.token ??
    root?.accessToken ??
    root?.authToken ??
    nested?.token ??
    nested?.accessToken ??
    nested?.authToken;

  return typeof token === 'string' && token.trim() ? token.trim() : null;
}

function saveBearerTokenFromPayload(payload: unknown) {
  const token = extractBearerToken(payload);

  if (!token) {
    return;
  }

  setRuntimeBearerToken(token);
  updateApplicationData({ backendToken: token });
  console.log('AUTH TOKEN UPDATED:', `${token.slice(0, 12)}...${token.slice(-8)}`);
}

function buildUrl(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

function parseJson(text: string) {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function unwrapPayload<T>(payload: unknown): T {
  if (payload && typeof payload === 'object') {
    const envelope = payload as ApiEnvelope<T>;

    if ('data' in envelope) {
      return envelope.data as T;
    }

    if ('result' in envelope) {
      return envelope.result as T;
    }

    if ('payload' in envelope) {
      return envelope.payload as T;
    }
  }

  return payload as T;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: RequestBody;
    headers?: Record<string, string>;
    skipAuth?: boolean;
    captureToken?: boolean;
    requireAuth?: boolean;
    sendAuth?: boolean;
    unwrap?: boolean;
    timeoutMs?: number;
  } = {}
) {
  const hasBody = options.body !== undefined;
  const requiresAuth = options.requireAuth ?? false;
  const shouldSendAuth = !options.skipAuth && (requiresAuth || options.sendAuth === true);
  const shouldCaptureToken = options.captureToken ?? !options.skipAuth;
  const bearerToken = shouldSendAuth ? getSavedBearerToken() : '';
  const requestUrl = buildUrl(path);
  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort(), options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS);

  if (requiresAuth && !bearerToken) {
    clearTimeout(timeout);
    throw new ApiError('Missing bearer token. Complete OTP verification and try again.', 401, {
      message: 'Missing bearer token',
      endpoint: requestUrl,
    });
  }

  console.log('API REQUEST:', requestUrl, options.method ?? (hasBody ? 'POST' : 'GET'), options.body);
  try {
    const response = await fetch(requestUrl, {
      method: options.method ?? (hasBody ? 'POST' : 'GET'),
      headers: {
        Accept: 'application/json',
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...(apiKey ? { 'x-api-key': apiKey } : {}),
        ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
        ...options.headers,
      },
      body: hasBody ? JSON.stringify(options.body) : undefined,
      signal: abortController.signal,
    });
    const payload = parseJson(await response.text());
    console.log('API RESPONSE:', requestUrl, payload);

    if (shouldCaptureToken) {
      saveBearerTokenFromPayload(payload);
    }

    const payloadSuccess =
      payload &&
      typeof payload === 'object' &&
      'success' in payload &&
      (payload as { success?: unknown }).success === true;

    if (!response.ok && !payloadSuccess) {
      const message = readPayloadMessage(payload) ?? `API request failed with status ${response.status}`;

      throw new ApiError(message, response.status, payload);
    }

    return options.unwrap === false ? (payload as T) : unwrapPayload<T>(payload);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('API request timed out. Please try again.', 408, {
        message: 'Request timed out',
        endpoint: requestUrl,
      });
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}