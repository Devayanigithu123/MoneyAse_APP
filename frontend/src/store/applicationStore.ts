import { useSyncExternalStore } from 'react';

export type KYCMethod = 'digilocker' | 'pan';

export type ApplicationData = {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  aadhaar: string;
  permanentAddressLine1: string;
  permanentCity: string;
  permanentState: string;
  permanentPincode: string;
  officeAddressLine1: string;
  officeCity: string;
  officeState: string;
  officePincode: string;
  consentGiven: boolean;
  kycMethod: KYCMethod;
  selfieUri: string | null;
  agreementAccepted: boolean;
};

export const DEFAULT_APPLICATION_DATA: ApplicationData = {
  firstName: '',
  lastName: '',
  mobile: '',
  email: '',
  aadhaar: '',
  permanentAddressLine1: '',
  permanentCity: '',
  permanentState: '',
  permanentPincode: '',
  officeAddressLine1: '',
  officeCity: '',
  officeState: '',
  officePincode: '',
  consentGiven: false,
  kycMethod: 'digilocker',
  selfieUri: null,
  agreementAccepted: false,
};

let applicationState: ApplicationData = { ...DEFAULT_APPLICATION_DATA };

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return applicationState;
}

export function useApplicationStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function updateApplicationData(patch: Partial<ApplicationData>) {
  applicationState = {
    ...applicationState,
    ...patch,
  };

  emitChange();
}

export function resetApplicationData() {
  applicationState = { ...DEFAULT_APPLICATION_DATA };
  emitChange();
}

export function getApplicationData() {
  return applicationState;
}

export function getApplicantFullName() {
  return `${applicationState.firstName} ${applicationState.lastName}`.trim();
}

export function getMaskedAadhaar(aadhaar: string) {
  const lastFour = aadhaar.slice(-4);
  return aadhaar.length === 12 ? `XXXX XXXX ${lastFour}` : aadhaar;
}
