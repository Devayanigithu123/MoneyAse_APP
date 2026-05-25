require('dotenv').config();

const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { requestProvider, sendRequiredProviderResponse } = require('./providerClient');

const app = express();
const port = Number(process.env.PORT || 4000);
const appApiKey = process.env.APP_API_KEY || '';
const corsOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.length === 0 || corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origin is not allowed by CORS'));
    },
  })
);

app.use((request, response, next) => {
  if (!appApiKey || request.path === '/health') {
    next();
    return;
  }

  if (
    request.path === '/api/quess-emi/digilocker/callback' ||
    request.path === '/quess/digilocker/callback'
  ) {
    next();
    return;
  }

  if (request.header('x-api-key') === appApiKey) {
    next();
    return;
  }

  response.status(401).json({ message: 'Invalid API key' });
});

const profile = {
  name: 'Rajesh Kumar',
  phone: '+91 98765 43210',
  email: 'rajesh.kumar@example.com',
  pan: 'ABCDE1234F',
  aadhaar: 'XXXX XXXX 4904',
  address: '345 1st Cross, Bengaluru, Karnataka - 560064',
  profileImage: null,
};

let loans = [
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

let notifications = [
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
    message: 'Your next EMI of Rs. 8,450 is scheduled for 05 May 2026.',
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

const products = [
  { id: '1', name: 'Salary Advance', icon: 'wallet-outline', description: 'Early salary access', tone: 'primary' },
  { id: '2', name: 'Flexible EMI', icon: 'calendar-outline', description: 'Part-pay or complete', tone: 'success' },
  { id: '3', name: 'Credit Shield', icon: 'shield-checkmark-outline', description: 'Protect repayments', tone: 'accent' },
  { id: '4', name: 'Personal Loan', icon: 'cash-outline', description: 'Quick approval', tone: 'primary' },
];

const banners = [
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
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function requireFields(body, fields) {
  const missing = fields.filter((field) => body[field] === undefined || body[field] === null || body[field] === '');

  if (missing.length > 0) {
    const error = new Error(`Missing required fields: ${missing.join(', ')}`);
    error.status = 400;
    throw error;
  }
}

function addNotification(notification) {
  notifications = [
    {
      id: `${Date.now()}`,
      time: 'Just now',
      unread: true,
      ...notification,
    },
    ...notifications,
  ];
}

function buildDigilockerCallbackHtml(request) {
  const returnUrl = readDigilockerCallbackValue(request, 'returnUrl') || 'moneyase://kyc-selection';
  const queryParams = new URLSearchParams(request.query || {});
  queryParams.delete('returnUrl');
  const appendedQuery = queryParams.toString();
  const deepLink = appendedQuery
    ? `${returnUrl}${returnUrl.includes('?') ? '&' : '?'}${appendedQuery}`
    : returnUrl;
  const safeDeepLink = deepLink.replace(/"/g, '&quot;');
  // Escape for embedding inside a double-quoted JS string literal (do not use HTML entities — they break JSON.parse in the app WebView).
  const callbackPayload = JSON.stringify({
    type: 'digilocker_callback',
    status: 'success',
    client_id: readDigilockerCallbackValue(request, 'client_id') || readDigilockerCallbackValue(request, 'clientId'),
    gateway: readDigilockerCallbackValue(request, 'gateway'),
  })
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>DigiLocker Verification Complete</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background: #f7f9fc;
        color: #163a86;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        margin: 0;
        padding: 24px;
        text-align: center;
      }
      .card {
        max-width: 420px;
        width: 100%;
        background: #fff;
        border-radius: 18px;
        padding: 28px;
        box-shadow: 0 12px 36px rgba(22, 58, 134, 0.12);
      }
      .title {
        font-size: 22px;
        font-weight: 700;
        margin-bottom: 12px;
      }
      .copy {
        color: #5f6f8f;
        line-height: 1.6;
        margin-bottom: 22px;
      }
      .button {
        display: inline-block;
        background: #163a86;
        color: white;
        text-decoration: none;
        padding: 12px 18px;
        border-radius: 999px;
        font-weight: 700;
      }
      .small {
        font-size: 12px;
        color: #7b879c;
        margin-top: 16px;
        word-break: break-word;
      }
    </style>
    <script>
      setTimeout(function () {
        try {
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage("${callbackPayload}");
            return;
          }
        } catch (error) {
          // If the bridge is unavailable, fall through to the deep link.
        }

        window.location.href = "${safeDeepLink}";
      }, 100);
    </script>
  </head>
  <body>
    <div class="card">
      <div class="title">Verification complete</div>
      <div class="copy">
        Aadhaar verification finished successfully. Returning you to the MoneyAse app now.
      </div>
      <a class="button" href="${safeDeepLink}">Open MoneyAse</a>
      <div class="small">If the app does not return automatically, tap the button above.</div>
    </div>
  </body>
</html>`;
}

function readDigilockerCallbackValue(request, key) {
  const queryValue = request.query?.[key];
  const bodyValue = request.body?.[key];
  const value = queryValue ?? bodyValue;

  return typeof value === 'string' ? value.trim() : '';
}

function isDigilockerSuccess(request) {
  return readDigilockerCallbackValue(request, 'status').toLowerCase() === 'success';
}

async function triggerDigilockerAadhaarDownload(request) {
  const clientId =
    readDigilockerCallbackValue(request, 'client_id') ||
    readDigilockerCallbackValue(request, 'clientId');

  console.log('DigiLocker callback query:', request.query);
  console.log('DigiLocker callback body:', request.body);

  if (!clientId || !isDigilockerSuccess(request)) {
    return;
  }

  try {
    await requestProvider(request, '/api/quess-emi/digilocker/download-aadhaar', {
      method: 'POST',
      body: { clientId },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn('Unable to trigger DigiLocker Aadhaar download:', message);
  }
}

async function handleDigilockerCallback(request, response) {
  await triggerDigilockerAadhaarDownload(request);
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.send(buildDigilockerCallbackHtml(request));
}

function proxyProvider(path, optionsForRequest) {
  return async (request, response, next) => {
    try {
      await sendRequiredProviderResponse(request, response, path, optionsForRequest?.(request) || {});
    } catch (error) {
      next(error);
    }
  };
}

app.get('/health', (_request, response) => {
  response.json({ ok: true, service: 'moneyase-backend' });
});

app.get('/api/profile', (_request, response) => {
  response.json(clone(profile));
});

app.get('/api/loans', (_request, response) => {
  response.json(clone(loans));
});

app.get('/api/notifications', (_request, response) => {
  response.json(clone(notifications));
});

app.get('/api/dashboard', (_request, response) => {
  response.json({
    user: clone(profile),
    creditScore: {
      score: 750,
      maxScore: 900,
      rating: 'Excellent',
      description: 'Strong repayment behavior keeps you eligible for premium and quick-disbursal offers.',
    },
    banners: clone(banners),
    products: clone(products),
    loans: clone(loans),
  });
});

app.patch('/api/notifications/:id/read', (request, response) => {
  notifications = notifications.map((item) =>
    item.id === request.params.id ? { ...item, unread: false } : item
  );

  response.json({ ok: true });
});

app.post('/api/notifications/:id/read', (request, response) => {
  notifications = notifications.map((item) =>
    item.id === request.params.id ? { ...item, unread: false } : item
  );

  response.json({ ok: true });
});

app.post('/api/repayments', (request, response) => {
  requireFields(request.body, ['loanId', 'mode', 'amount']);
  const { loanId, mode, amount } = request.body;

  loans = loans.map((loan) => {
    if (loan.id !== String(loanId)) {
      return loan;
    }

    if (mode === 'full') {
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

    return {
      ...loan,
      progress: Math.min(1, Number(loan.progress) + 0.08),
    };
  });

  addNotification({
    title: mode === 'full' ? 'Loan Closure Initiated' : 'Partial Payment Scheduled',
    message:
      mode === 'full'
        ? `Your full repayment request for ${amount} has been submitted.`
        : `Your partial repayment request for ${amount} has been scheduled successfully.`,
    actionLabel: 'View loan',
    category: 'repayment',
  });

  response.json({ ok: true });
});

app.post('/api/auth/send-otp', proxyProvider('/api/auth/send-otp'));
app.post('/api/auth/verify-otp', proxyProvider('/api/auth/verify-otp'));
app.post('/api/quess-emi/create-applicant', proxyProvider('/api/quess-emi/create-applicant'));
app.post('/api/quess-emi/submit-applicant', proxyProvider('/api/quess-emi/submit-applicant'));
app.post('/api/quess-emi/verify-pan', proxyProvider('/api/quess-emi/verify-pan'));
app.all('/api/quess-emi/digilocker/callback', handleDigilockerCallback);
app.all('/quess/digilocker/callback', handleDigilockerCallback);
app.post('/api/quess-emi/digilocker/download-aadhaar', proxyProvider('/api/quess-emi/digilocker/download-aadhaar'));
app.post('/quess/digilocker/download-aadhaar', proxyProvider('/api/quess-emi/digilocker/download-aadhaar'));
app.post('/api/quess-emi/calculate', proxyProvider('/api/quess-emi/calculate'));
app.post('/api/quess-emi/apply', proxyProvider('/api/quess-emi/apply'));
app.get(
  '/api/quess-emi/get-applicant-status',
  proxyProvider('/api/quess-emi/get-applicant-status', (request) => ({ query: request.query }))
);
app.post('/api/quess-emi/face-match', proxyProvider('/api/quess-emi/face-match'));
app.get(
  '/api/quess-emi/face-match',
  proxyProvider('/api/quess-emi/face-match', (request) => ({ query: request.query }))
);
app.post('/api/quess-emi/check-liveness', proxyProvider('/api/quess-emi/check-liveness'));
app.get(
  '/api/quess-emi/check-liveness',
  proxyProvider('/api/quess-emi/check-liveness', (request) => ({ query: request.query }))
);
app.post('/quess/create-payment-link', proxyProvider('/quess/create-payment-link'));

app.use((request, response) => {
  response.status(404).json({ message: `Route not found: ${request.method} ${request.path}` });
});

app.use((error, _request, response, _next) => {
  const status = error.status || 500;
  response.status(status).json({
    message: status === 500 ? 'Internal server error' : error.message,
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`MoneyAse backend listening on http://0.0.0.0:${port}`);
});
