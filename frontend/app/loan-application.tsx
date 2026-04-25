import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import { useFeedback } from '@/src/components/feedback/FeedbackProvider';
import {
  ApplicationData,
  getApplicationData,
  updateApplicationData,
} from '@/src/store/applicationStore';
import { shouldUseBackend, submitQuessApplicant } from '@/src/services/backendApi';
import { getShadowStyle } from '@/src/utils/shadows';

type FieldKey =
  | 'firstName'
  | 'lastName'
  | 'mobile'
  | 'email'
  | 'aadhaar'
  | 'permanentAddressLine1'
  | 'permanentCity'
  | 'permanentState'
  | 'permanentPincode'
  | 'officeAddressLine1'
  | 'officeCity'
  | 'officeState'
  | 'officePincode'
  | 'consentGiven';

type FormErrors = Partial<Record<FieldKey, string>>;

const IMPORTANT_MISSING_LABELS = {
  firstName: 'First Name',
  lastName: 'Last Name',
  mobile: 'Mobile Number',
  aadhaar: 'Aadhaar Number',
  permanentAddress: 'Permanent Address',
  officeAddress: 'Office Address',
  consentGiven: 'Consent',
} as const;

export default function LoanApplicationScreen() {
  const router = useRouter();
  const { showModal, showToast } = useFeedback();
  const [formData, setFormData] = useState<ApplicationData>(() => ({
    ...getApplicationData(),
  }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isFormValid = useMemo(
    () =>
      formData.firstName.trim().length > 0 &&
      formData.lastName.trim().length > 0 &&
      formData.mobile.length === 10 &&
      formData.aadhaar.length === 12 &&
      formData.permanentAddressLine1.trim().length > 0 &&
      formData.permanentCity.trim().length > 0 &&
      formData.permanentState.trim().length > 0 &&
      formData.permanentPincode.length === 6 &&
      formData.officeAddressLine1.trim().length > 0 &&
      formData.officeCity.trim().length > 0 &&
      formData.officeState.trim().length > 0 &&
      formData.officePincode.length === 6 &&
      formData.consentGiven,
    [formData]
  );

  const updateField = (field: FieldKey, value: string | boolean) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  };

  const sanitizeDigits = (value: string, length: number) =>
    value.replace(/\D/g, '').slice(0, length);

  const validateForm = () => {
    const nextErrors: FormErrors = {};
    const missingFields = new Set<string>();

    if (!formData.firstName.trim()) {
      nextErrors.firstName = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.firstName);
    }

    if (!formData.lastName.trim()) {
      nextErrors.lastName = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.lastName);
    }

    if (!formData.mobile.trim()) {
      nextErrors.mobile = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.mobile);
    } else if (formData.mobile.length !== 10) {
      nextErrors.mobile = 'Mobile number must be 10 digits.';
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!formData.aadhaar.trim()) {
      nextErrors.aadhaar = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.aadhaar);
    } else if (formData.aadhaar.length !== 12) {
      nextErrors.aadhaar = 'Aadhaar number must be 12 digits.';
    }

    if (!formData.permanentAddressLine1.trim()) {
      nextErrors.permanentAddressLine1 = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.permanentAddress);
    }

    if (!formData.permanentCity.trim()) {
      nextErrors.permanentCity = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.permanentAddress);
    }

    if (!formData.permanentState.trim()) {
      nextErrors.permanentState = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.permanentAddress);
    }

    if (!formData.permanentPincode.trim()) {
      nextErrors.permanentPincode = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.permanentAddress);
    } else if (formData.permanentPincode.length !== 6) {
      nextErrors.permanentPincode = 'Permanent pincode must be 6 digits.';
    }

    if (!formData.officeAddressLine1.trim()) {
      nextErrors.officeAddressLine1 = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.officeAddress);
    }

    if (!formData.officeCity.trim()) {
      nextErrors.officeCity = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.officeAddress);
    }

    if (!formData.officeState.trim()) {
      nextErrors.officeState = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.officeAddress);
    }

    if (!formData.officePincode.trim()) {
      nextErrors.officePincode = 'This field is required.';
      missingFields.add(IMPORTANT_MISSING_LABELS.officeAddress);
    } else if (formData.officePincode.length !== 6) {
      nextErrors.officePincode = 'Office pincode must be 6 digits.';
    }

    if (!formData.consentGiven) {
      nextErrors.consentGiven = 'Please accept the consent to continue.';
      missingFields.add(IMPORTANT_MISSING_LABELS.consentGiven);
    }

    setErrors(nextErrors);

    if (missingFields.size > 0) {
      showModal(
        'Fill Empty Fields',
        `Please fill the required fields: ${Array.from(missingFields).join(', ')}.`
      );
    } else if (Object.keys(nextErrors).length > 0) {
      showModal(
        'Check Highlighted Fields',
        'Please correct the highlighted fields and try again.'
      );
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    const nextApplicationData = {
      ...formData,
      agreementAccepted: false,
      selfieUri: null,
    };

    try {
      setIsSubmitting(true);

      if (shouldUseBackend() && !nextApplicationData.backendApplicantId) {
        showModal(
          'Applicant not created',
          'The backend needs a Quess applicant id. Set EXPO_PUBLIC_QUESS_APPLICANT_ID in .env and verify OTP again.'
        );
        return;
      }

      await submitQuessApplicant(nextApplicationData);
      updateApplicationData(nextApplicationData);

      showToast('Application details saved. Continue with KYC.', 'success');
      router.push('/kyc-selection');
    } catch (requestError) {
      showModal(
        'Application submit failed',
        requestError instanceof Error
          ? requestError.message
          : 'Unable to submit applicant details. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderInput = (
    field: FieldKey,
    label: string,
    options?: {
      placeholder?: string;
      keyboardType?: 'default' | 'email-address' | 'number-pad' | 'phone-pad';
      maxLength?: number;
      autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
      valueTransformer?: (value: string) => string;
    }
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, errors[field] ? styles.inputError : null]}
        placeholder={options?.placeholder}
        placeholderTextColor={COLORS.textLight}
        keyboardType={options?.keyboardType ?? 'default'}
        maxLength={options?.maxLength}
        autoCapitalize={options?.autoCapitalize ?? 'words'}
        value={String(formData[field] ?? '')}
        onChangeText={(value) =>
          updateField(field, options?.valueTransformer ? options.valueTransformer(value) : value)
        }
      />
      {errors[field] ? <Text style={styles.errorText}>{errors[field]}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Applicant Details</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.content}>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '25%' }]} />
            </View>
            <Text style={styles.progressText}>Step 1 of 4</Text>
          </View>

          <View style={styles.sectionHeader}>
            <Ionicons name="person" size={18} color={COLORS.textWhite} />
            <Text style={styles.sectionHeaderText}>Applicant Details</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.column}>
                {renderInput('firstName', 'First Name *', {
                  placeholder: 'Enter first name',
                })}
              </View>
              <View style={styles.column}>
                {renderInput('lastName', 'Last Name *', {
                  placeholder: 'Enter last name',
                })}
              </View>
            </View>

            <View style={styles.row}>
            <View style={styles.column}>
                {renderInput('mobile', 'Mobile *', {
                  placeholder: '10-digit mobile number',
                  keyboardType: 'phone-pad',
                  maxLength: 10,
                  autoCapitalize: 'none',
                  valueTransformer: (value) => sanitizeDigits(value, 10),
                })}
              </View>
              <View style={styles.column}>
                {renderInput('aadhaar', 'Aadhaar *', {
                  placeholder: '12-digit Aadhaar number',
                  keyboardType: 'number-pad',
                  maxLength: 12,
                  autoCapitalize: 'none',
                  valueTransformer: (value) => sanitizeDigits(value, 12),
                })}
              </View>
            </View>

            {renderInput('email', 'Email', {
              placeholder: 'name@example.com',
              keyboardType: 'email-address',
              autoCapitalize: 'none',
            })}

            <Text style={styles.subSectionTitle}>Permanent Address *</Text>
            {renderInput('permanentAddressLine1', 'Address Line', {
              placeholder: 'Enter permanent address',
            })}

            <View style={styles.row}>
              <View style={styles.column}>
                {renderInput('permanentCity', 'City', {
                  placeholder: 'City',
                })}
              </View>
              <View style={styles.column}>
                {renderInput('permanentPincode', 'Pincode', {
                  placeholder: '6-digit pincode',
                  keyboardType: 'number-pad',
                  maxLength: 6,
                  autoCapitalize: 'none',
                  valueTransformer: (value) => sanitizeDigits(value, 6),
                })}
              </View>
            </View>

            {renderInput('permanentState', 'State', {
              placeholder: 'State',
            })}

            <Text style={styles.subSectionTitle}>Office Address *</Text>
            {renderInput('officeAddressLine1', 'Address Line', {
              placeholder: 'Enter office address',
            })}

            <View style={styles.row}>
              <View style={styles.column}>
                {renderInput('officeCity', 'City', {
                  placeholder: 'City',
                })}
              </View>
              <View style={styles.column}>
                {renderInput('officePincode', 'Pincode', {
                  placeholder: '6-digit pincode',
                  keyboardType: 'number-pad',
                  maxLength: 6,
                  autoCapitalize: 'none',
                  valueTransformer: (value) => sanitizeDigits(value, 6),
                })}
              </View>
            </View>

            {renderInput('officeState', 'State', {
              placeholder: 'State',
            })}

            <TouchableOpacity
              style={styles.consentRow}
              activeOpacity={0.8}
              onPress={() => updateField('consentGiven', !formData.consentGiven)}
            >
              <View style={[styles.checkbox, formData.consentGiven && styles.checkboxChecked]}>
                {formData.consentGiven ? (
                  <Ionicons name="checkmark" size={14} color={COLORS.textWhite} />
                ) : null}
              </View>
              <Text style={styles.consentText}>
                Consent to conducting a credit bureau check, verify my KYC details through
                DigiLocker, UDAI or CKYC, and processing my information according to the
                company&apos;s policies and Terms & Conditions.
              </Text>
            </TouchableOpacity>
            {errors.consentGiven ? (
              <Text style={[styles.errorText, styles.checkboxError]}>{errors.consentGiven}</Text>
            ) : null}

            <TouchableOpacity
              style={[styles.submitButton, !isFormValid && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={!isFormValid || isSubmitting}
              activeOpacity={0.85}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? 'Submitting...' : 'Submit Application'}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.textWhite} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 18,
    backgroundColor: COLORS.background,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSpacer: {
    width: 42,
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  progressContainer: {
    marginBottom: 18,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primaryLight,
  },
  progressText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  sectionHeader: {
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionHeaderText: {
    color: COLORS.textWhite,
    fontSize: 16,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.background,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    ...getShadowStyle({ opacity: 0.1, radius: 16, y: 8, blur: 18 }),
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  column: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  input: {
    height: 52,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: '#EEF4FF',
    paddingHorizontal: 14,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  inputError: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorLight,
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    color: COLORS.error,
  },
  subSectionTitle: {
    marginTop: 4,
    marginBottom: 8,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 6,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: COLORS.info,
    borderColor: COLORS.info,
  },
  consentText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  checkboxError: {
    marginLeft: 30,
  },
  submitButton: {
    marginTop: 20,
    backgroundColor: COLORS.info,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
});
