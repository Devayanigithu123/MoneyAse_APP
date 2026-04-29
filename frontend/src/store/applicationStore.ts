import { create } from 'zustand';

export type KYCMethod = 'digilocker' | 'pan';

export type ApplicationData = {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  panNumber: string;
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
  phoneVerified: boolean;
  otpLastSentAt: string | null;
  notificationOptIn: boolean;
  backendToken: string | null;
  backendApplicantId: number | null;
};

type ApplicationStoreState = ApplicationData & {
  updateApplicationData: (patch: Partial<ApplicationData>) => void;
  resetApplicationData: () => void;
};

export const DEFAULT_APPLICATION_DATA: ApplicationData = {
  firstName: '',
  lastName: '',
  mobile: '',
  email: '',
  panNumber: '',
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
  phoneVerified: false,
  otpLastSentAt: null,
  notificationOptIn: false,
  backendToken: null,
  backendApplicantId: null,
};

const useApplicationZustandStore = create<ApplicationStoreState>((set) => ({
  ...DEFAULT_APPLICATION_DATA,
  updateApplicationData: (patch) => set((state) => ({ ...state, ...patch })),
  resetApplicationData: () => set(() => ({ ...DEFAULT_APPLICATION_DATA })),
}));

export function useApplicationStore() {
  const {
    updateApplicationData: _updateApplicationData,
    resetApplicationData: _resetApplicationData,
    ...applicationData
  } = useApplicationZustandStore();

  return applicationData;
}

export function updateApplicationData(patch: Partial<ApplicationData>) {
  useApplicationZustandStore.getState().updateApplicationData(patch);
}

export function resetApplicationData() {
  useApplicationZustandStore.getState().resetApplicationData();
}

export function getApplicationData() {
  const {
    updateApplicationData: _update,
    resetApplicationData: _reset,
    ...applicationData
  } = useApplicationZustandStore.getState();

  return applicationData;
}

export function getApplicantFullName() {
  const state = getApplicationData();
  return `${state.firstName} ${state.lastName}`.trim();
}

export function getMaskedAadhaar(aadhaar: string) {
  const lastFour = aadhaar.slice(-4);
  return aadhaar.length === 12 ? `XXXX XXXX ${lastFour}` : aadhaar;
}
