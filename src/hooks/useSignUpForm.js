import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { authService } from "@/lib";
import {
  EMPTY_SIGN_UP_FORM,
  getVerifyEmailPath,
  normalizeRole,
  toSignUpPayload,
  validateSignUp,
} from "@/lib/signUpForm";

const VERIFY_REDIRECT_DELAY_MS = 900;

/**
 * State and actions for the sign-up form: the chosen role, field values,
 * errors, Google sign-up and account creation.
 */
export function useSignUpForm({ redirectPath }) {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState(EMPTY_SIGN_UP_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const role = normalizeRole(selectedRole);

  const clearError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    clearError(field);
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
    const newErrors = validateSignUp({ form, role: selectedRole, agreed });
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await register(toSignUpPayload(form, selectedRole));
      setSuccess(true);
      setTimeout(() => {
        navigate(getVerifyEmailPath(form.email, redirectPath));
      }, VERIFY_REDIRECT_DELAY_MS);
    } catch (err) {
      setErrors({
        password: err.message || "Sign-up failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    errors,
    selectedRole,
    isFarmer: role === "FARMER",
    isAgent: role === "AGENT",
    hasSelectedRole: Boolean(selectedRole),
    agreed,
    loading,
    success,
    setField,
    selectRole,
    setAgreement,
    continueWithGoogle,
    submit,
  };
}
