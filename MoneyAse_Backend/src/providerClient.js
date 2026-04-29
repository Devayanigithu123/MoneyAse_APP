const crypto = require('crypto');

function trimTrailingSlashes(value) {
  return value.replace(/\/+$/, '');
}

function isConfigured() {
  return Boolean(process.env.QUESS_BASE_URL);
}

function getBearerToken(request) {
  const authorization = request.header('authorization');

  if (authorization) {
    return authorization;
  }

  if (process.env.QUESS_BEARER_TOKEN) {
    return `Bearer ${process.env.QUESS_BEARER_TOKEN}`;
  }

  return '';
}

function buildUrl(path, query = {}) {
  const url = new URL(`${trimTrailingSlashes(process.env.QUESS_BASE_URL)}${path}`);

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  return url;
}

function getSignedHeaders(rawBody) {
  const apiKey = process.env.QUESS_API_KEY || '';
  const secret = process.env.QUESS_HMAC_SECRET || '';
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const timestampHeader = process.env.QUESS_HMAC_TIMESTAMP_HEADER || 'x-signature';
  const signatureHeader = process.env.QUESS_HMAC_SIGNATURE_HEADER || 'x-timestamp';
  const headers = {};

  if (apiKey) {
    headers['x-api-key'] = apiKey;
  }

  if (secret) {
    const signature = crypto.createHmac('sha256', secret).update(timestamp + rawBody).digest('hex');
    headers[timestampHeader] = timestamp;
    headers[signatureHeader] = signature;
  }

  return headers;
}

async function requestProvider(request, path, options = {}) {
  if (!isConfigured()) {
    return null;
  }

  const method = options.method || request.method;
  const body = options.body === undefined ? request.body : options.body;
  const rawBody = method === 'GET' || body === undefined ? '' : JSON.stringify(body);
  const headers = {
    Accept: 'application/json',
    ...getSignedHeaders(rawBody),
  };
  const bearerToken = getBearerToken(request);

  if (rawBody) {
    headers['Content-Type'] = 'application/json';
  }

  if (bearerToken) {
    headers.Authorization = bearerToken;
  }

  const providerResponse = await fetch(buildUrl(path, options.query), {
    method,
    headers,
    body: rawBody || undefined,
  });
  const text = await providerResponse.text();
  const contentType = providerResponse.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') && text ? JSON.parse(text) : text;

  return {
    ok: providerResponse.ok,
    status: providerResponse.status,
    payload,
  };
}

async function sendProviderResponse(request, response, path, options = {}) {
  const providerResult = await requestProvider(request, path, options);

  if (!providerResult) {
    return false;
  }

  response.status(providerResult.status).json(providerResult.payload || {});
  return true;
}

async function sendRequiredProviderResponse(request, response, path, options = {}) {
  if (!isConfigured()) {
    response.status(503).json({
      message: 'External API is not configured. Set QUESS_BASE_URL, QUESS_API_KEY, and QUESS_HMAC_SECRET in backend .env.',
    });
    return true;
  }

  return sendProviderResponse(request, response, path, options);
}

module.exports = {
  isConfigured,
  sendRequiredProviderResponse,
  sendProviderResponse,
};
