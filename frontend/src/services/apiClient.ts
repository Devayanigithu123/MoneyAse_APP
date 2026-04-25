import { apiBaseUrl, apiBearerToken, apiKey } from '@/src/services/apiConfig';

type RequestBody = Record<string, unknown> | unknown[] | string | number | boolean | null;

type ApiEnvelope<T> = {
  data?: T;
  result?: T;
  payload?: T;
};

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
  } = {}
) {
  const hasBody = options.body !== undefined;
  const bearerToken = runtimeBearerToken || apiBearerToken;
  const response = await fetch(buildUrl(path), {
    method: options.method ?? (hasBody ? 'POST' : 'GET'),
    headers: {
      Accept: 'application/json',
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...(apiKey ? { 'x-api-key': apiKey } : {}),
      ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
      ...options.headers,
    },
    body: hasBody ? JSON.stringify(options.body) : undefined,
  });
  const payload = parseJson(await response.text());

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'message' in payload
        ? String((payload as { message: unknown }).message)
        : `API request failed with status ${response.status}`;

    throw new ApiError(message, response.status, payload);
  }

  return unwrapPayload<T>(payload);
}
