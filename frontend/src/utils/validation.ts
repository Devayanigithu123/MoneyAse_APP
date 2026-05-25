export function digitsOnly(value: string, length?: number) {
  const normalized = value.replace(/\D/g, '');
  return typeof length === 'number' ? normalized.slice(0, length) : normalized;
}

export function normalizePan(value: string) {
  return value.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 10);
}

export function validatePhone(value: string) {
  if (!value.trim()) {
    return 'Enter your mobile number.';
  }

  if (!/^\d{10}$/.test(value)) {
    return 'Mobile number must be 10 digits.';
  }

  return null;
}

export function validateOtp(value: string) {
  if (!/^\d{5}$/.test(value)) {
    return 'Enter the 5-digit OTP.';
  }

  return null;
}

export function validatePan(value: string) {
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value)) {
    return 'Enter a valid PAN number.';
  }

  return null;
}

export function validateAadhaar(value: string) {
  if (!/^\d{12}$/.test(value)) {
    return 'Aadhaar number must be 12 digits.';
  }

  return null;
}
