import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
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
  digilockerVerified: boolean;
  otpLastSentAt: string | null;
  notificationOptIn: boolean;
  backendToken: string | null;
  backendApplicantId: number | null;
  digilockerRedirectUrl: string | null;
};

type ApplicationStoreState = ApplicationData & {
  updateApplicationData: (patch: Partial<ApplicationData>) => void;
  resetApplicationData: () => void;
};

const APPLICATION_STORAGE_FILE = 'application-data.json';
const APPLICATION_STORAGE_DIR = FileSystem.documentDirectory
  ? `${FileSystem.documentDirectory}moneyase`
  : null;
const APPLICATION_STORAGE_PATH = APPLICATION_STORAGE_DIR
  ? `${APPLICATION_STORAGE_DIR}/${APPLICATION_STORAGE_FILE}`
  : null;

let hydrationPromise: Promise<void> | null = null;

const HYDRATION_TIMEOUT_MS = 5000;

async function readPersistedApplicationData() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      const rawValue = window.localStorage.getItem(APPLICATION_STORAGE_FILE);

      return rawValue ? (JSON.parse(rawValue) as Partial<ApplicationData>) : null;
    }

    if (!APPLICATION_STORAGE_PATH) {
      return null;
    }

    const info = await FileSystem.getInfoAsync(APPLICATION_STORAGE_PATH);

    if (!info.exists) {
      return null;
    }

    const rawValue = await FileSystem.readAsStringAsync(APPLICATION_STORAGE_PATH);

    return rawValue ? (JSON.parse(rawValue) as Partial<ApplicationData>) : null;
  } catch {
    return null;
  }
}

async function persistApplicationData(data: ApplicationData) {
  try {
    const rawValue = JSON.stringify(data);

    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(APPLICATION_STORAGE_FILE, rawValue);
      return;
    }

    if (!APPLICATION_STORAGE_PATH || !APPLICATION_STORAGE_DIR) {
      return;
    }

    await FileSystem.makeDirectoryAsync(APPLICATION_STORAGE_DIR, { intermediates: true }).catch(
      () => undefined
    );
    await FileSystem.writeAsStringAsync(APPLICATION_STORAGE_PATH, rawValue);
  } catch {
    // Persistence should never block the user flow.
  }
}

export async function hydrateApplicationData() {
  if (!hydrationPromise) {
    hydrationPromise = Promise.race([
      (async () => {
        const persistedData = await readPersistedApplicationData();

        if (persistedData) {
          useApplicationZustandStore.setState((state) => ({
            ...state,
            ...DEFAULT_APPLICATION_DATA,
            ...persistedData,
          }));
        }
      })(),
      new Promise<void>((resolve) => {
        setTimeout(resolve, HYDRATION_TIMEOUT_MS);
      }),
    ]);
  }

  await hydrationPromise;
}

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
  digilockerVerified: false,
  otpLastSentAt: null,
  notificationOptIn: false,
  backendToken: null,
  backendApplicantId: null,
  digilockerRedirectUrl: null,
};

const useApplicationZustandStore = create<ApplicationStoreState>((set) => ({
  ...DEFAULT_APPLICATION_DATA,
  updateApplicationData: (patch) =>
    set((state) => {
      const nextState = { ...state, ...patch };
      void persistApplicationData(nextState);
      return nextState;
    }),
  resetApplicationData: () =>
    set(() => {
      void persistApplicationData(DEFAULT_APPLICATION_DATA);
      return { ...DEFAULT_APPLICATION_DATA };
    }),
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