import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { useCommissionRange } from "@/hooks/useCommissionRange";
import { authService } from "@/lib";
import { getVerifyEmailPath, rememberPostVerifyRedirect } from "@/lib/authRedirect";
import { getHomePath } from "@/lib/roleHome";
import {
  DOCUMENT_FIELDS,
  EMPTY_SIGN_UP_FORM,
  describeDocumentProblem,
  normalizeRole,
  placeSignUpError,
  toSignUpPayload,
  validateSignUp,
} from "@/lib/signUpForm";

const NEXT_STEP_DELAY_MS = 900;

/**
 * Where a new account goes next: email verification, or straight in when
 * the server already counts the email as verified.
 */
const getNextStep = ({ user, email, redirectPath }) => {
  if (!user?.isVerified) {
    return { path: getVerifyEmailPath(email, redirectPath), needsVerification: true };
  }
  const role = normalizeRole(user.role);
  const path = role === "BUYER" && redirectPath ? redirectPath : getHomePath(role);
  return { path, needsVerification: false };
};

/**
 * State and actions for the sign-up form: the chosen role, field values,
 * errors, Google sign-up and account creation.
 */
export function useSignUpForm({ redirectPath }) {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [answers, setForm] = useState(EMPTY_SIGN_UP_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [nextStep, setNextStep] = useState(null);
  const nextStepTimer = useRef(null);

  useEffect(() => () => clearTimeout(nextStepTimer.current), []);

  const role = normalizeRole(selectedRole);
  const commissionRange = useCommissionRange(role === "AGENT");
  const form = {
    ...answers,
    commissionRate: answers.commissionRate ?? String(commissionRange.suggested),
  };

  const clearError = (field) => {
    setErrors((prev) => (prev[field] || prev.form ? { ...prev, [field]: undefined, form: undefined } : prev));
  };

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    clearError(field);
    if (DOCUMENT_FIELDS.includes(field)) {
      const problem = describeDocumentProblem(value);
      if (problem) setErrors((prev) => ({ ...prev, [field]: problem }));
    }
  };

  const selectRole = (value) => {
    setSelectedRole(value);
    clearError("role");
  };

  const setAgreement = (checked) => {
    setAgreed(checked);
    clearError("terms");
  };

  const continueWithGoogle = () => {
    if (!selectedRole) {
      setErrors((prev) => ({
        ...prev,
        role: "Select a user type before continuing with Google.",
      }));
      return;
    }
    authService.signInWithGoogle(selectedRole);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    const newErrors = validateSignUp({ form, role: selectedRole, agreed, commissionRange });
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const response = await register(toSignUpPayload(form, selectedRole));
      const step = getNextStep({ user: response?.user, email: form.email.trim(), redirectPath });
      if (step.needsVerification) rememberPostVerifyRedirect(redirectPath);
      setNextStep(step);
      nextStepTimer.current = setTimeout(() => navigate(step.path), NEXT_STEP_DELAY_MS);
    } catch (err) {
      const { field, message } = placeSignUpError(err);
      setErrors({ [field]: message });
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    commissionRange,
    errors,
    selectedRole,
    isFarmer: role === "FARMER",
    isAgent: role === "AGENT",
    agreed,
    loading,
    nextStep,
    setField,
    selectRole,
    setAgreement,
    continueWithGoogle,
    submit,
  };
}
