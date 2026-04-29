# MoneyAse Backend

Development backend for the MoneyAse Expo app.

## Run Locally

```powershell
cd "C:\Users\hp\OneDrive\Documents\MoneyAse_APP-main\MoneyAse_APP-main\MoneyAse_Backend"
npm install
copy .env.example .env
npm run dev
```

Then set the frontend API URL:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.0.10:4000
```

Use OTP `123456` in local development unless you change `DEMO_OTP`.

## Endpoints Used By The App

- `GET /api/dashboard`
- `GET /api/loans`
- `GET /api/notifications`
- `GET /api/profile`
- `POST /api/repayments`
- `PATCH /api/notifications/:id/read`
- `POST /api/auth/send-otp`
- `POST /api/auth/verify-otp`
- `POST /api/quess-emi/create-applicant`
- `POST /api/quess-emi/submit-applicant`
- `POST /api/quess-emi/verify-pan`
- `POST /api/quess-emi/calculate`
- `POST /api/quess-emi/apply`
- `POST /api/quess-emi/face-match`
- `POST /api/quess-emi/check-liveness`

This server uses in-memory data so the app can run end-to-end during development. Replace the demo provider functions with real Quess/payment/database calls before production.
