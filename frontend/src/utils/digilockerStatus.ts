function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

function findValue(source: unknown, keys: string[]): unknown {
  const root = asRecord(source);

  if (!root) {
    return undefined;
  }

  const nestedSources = [
    root,
    asRecord(root.data),
    asRecord(root.result),
    asRecord(root.payload),
    asRecord(root.applicant),
  ].filter((item): item is Record<string, unknown> => Boolean(item));

  for (const candidate of nestedSources) {
    for (const key of keys) {
      const value = candidate[key];

      if (value !== undefined && value !== null && value !== '') {
        return value;
      }
    }
  }

  return undefined;
}

function readString(source: unknown, keys: string[]): string {
  const value = findValue(source, keys);

  if (typeof value === 'string') {
    return value.trim();
  }

  if (typeof value === 'number') {
    return String(value);
  }

  return '';
}

function isCompletedValue(value: unknown): boolean {
  if (value === true) {
    return true;
  }

  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim().toLowerCase();

  return ['success', 'successful', 'verified', 'completed', 'complete', 'done', 'approved'].some(
    (item) => normalized.includes(item)
  );
}

function readBooleanish(value: unknown): boolean | null {
  if (value === true) {
    return true;
  }

  if (value === false) {
    return false;
  }

  if (typeof value === 'string') {
    const s = value.toLowerCase();

    if (['true', '1', 'yes', 'y'].includes(s)) {
      return true;
    }

    if (['false', '0', 'no', 'n'].includes(s)) {
      return false;
    }
  }

  return null;
}

const AADHAAR_KEYS = [
  'aadhaarNumber',
  'aadharNumber',
  'aadhaar',
  'aadhar',
  'aadhaarNo',
  'aadharNo',
  'aadhaar_no',
  'aadhar_no',
  'uid',
  'uidNumber',
  'uidaiNumber',
  'maskedAadhaar',
  'aadhaarMasked',
];

const STATUS_KEYS = [
  'digilockerStatus',
  'digiLockerStatus',
  'aadhaarDigiLockerStatus',
  'kycStatus',
  'documentStatus',
  'verificationStatus',
  'ekycStatus',
  'aadhaarStatus',
  'status',
  'message',
];

const SUCCESS_FLAG_KEYS = [
  'success',
  'verified',
  'isVerified',
  'kycVerified',
  'aadhaarVerified',
  'digilockerComplete',
];

const EXPLICIT_DL_KEYS = [
  'digilockerVerified',
  'isDigilockerVerified',
  'aadhaarDigiLockerVerified',
  'isAadhaarVerifiedFromDigilocker',
];

export type DigilockerVerificationRead = {
  isVerified: boolean;
  /** Digits only, up to 12 characters */
  aadhaar: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
};

/**
 * Interprets get-applicant-status (and similar) payloads from multiple possible provider shapes.
 */
export function readDigilockerVerification(payload: unknown): DigilockerVerificationRead {
  const aadhaarRaw = readString(payload, AADHAAR_KEYS);
  const aadhaarDigits = aadhaarRaw.replace(/\D/g, '').slice(0, 12);

  let explicitTrue = false;

  for (const key of EXPLICIT_DL_KEYS) {
    const v = findValue(payload, [key]);

    if (readBooleanish(v) === true) {
      explicitTrue = true;
      break;
    }
  }

  const statusValue = findValue(payload, STATUS_KEYS);
  const successValue = findValue(payload, SUCCESS_FLAG_KEYS);

  const isVerified =
    aadhaarDigits.length === 12 ||
    explicitTrue ||
    isCompletedValue(statusValue) ||
    isCompletedValue(successValue) ||
    readBooleanish(successValue) === true;

  return {
    isVerified,
    aadhaar: aadhaarDigits,
    firstName: readString(payload, ['firstName', 'first_name']),
    lastName: readString(payload, ['lastName', 'last_name']),
    email: readString(payload, ['emailId', 'email']),
    mobile: readString(payload, ['contactNo', 'mobile', 'phoneNumber']),
  };
}
