import React, { createContext, PropsWithChildren, useContext, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '@/src/constants/colors';

type ToastTone = 'info' | 'success' | 'warning';

type ModalState = {
  title: string;
  message: string;
} | null;

type FeedbackContextValue = {
  showToast: (message: string, tone?: ToastTone) => void;
  showModal: (title: string, message: string) => void;
  hideModal: () => void;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: PropsWithChildren) {
  const [toast, setToast] = useState<{ message: string; tone: ToastTone } | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const value = useMemo<FeedbackContextValue>(
    () => ({
      showToast(message, tone = 'info') {
        setToast({ message, tone });
        setTimeout(() => {
          setToast((current) => (current?.message === message ? null : current));
        }, 2600);
      },
      showModal(title, message) {
        setModal({ title, message });
      },
      hideModal() {
        setModal(null);
      },
    }),
    []
  );

  const toastTone = toast ? toastPalette[toast.tone] : null;

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      {toast && toastTone ? (
        <View pointerEvents="none" style={styles.toastLayer}>
          <View style={[styles.toast, { backgroundColor: toastTone.background }]}>
            <Text style={[styles.toastText, { color: toastTone.text }]}>{toast.message}</Text>
          </View>
        </View>
      ) : null}

      <Modal animationType="fade" transparent visible={Boolean(modal)} onRequestClose={() => setModal(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setModal(null)}>
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <Text style={styles.modalTitle}>{modal?.title}</Text>
            <Text style={styles.modalMessage}>{modal?.message}</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setModal(null)}>
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error('useFeedback must be used inside FeedbackProvider');
  }

  return context;
}

const toastPalette = {
  info: { background: COLORS.primary, text: COLORS.textWhite },
  success: { background: COLORS.success, text: COLORS.textWhite },
  warning: { background: COLORS.warningLight, text: COLORS.textPrimary },
} as const;

const styles = StyleSheet.create({
  toastLayer: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 100,
  },
  toast: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: 420,
  },
  toastText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 24,
    padding: 22,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
    marginBottom: 18,
  },
  modalButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalButtonText: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '700',
  },
});
