import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCommissionRange } from "@/hooks/useCommissionRange";
import { authService } from "@/lib";
import { getHomePath } from "@/lib/roleHome";
import {
  FARMER_DOCUMENTS,
  buildRoleSetupPayload,
  describeMissingField,
  describeSetupSaveError,
  describeStatusLoadError,
  getSetupFields,
  initialSetupForm,
  needsRoleSetup,
  validateRoleSetup,
} from "@/lib/roleSetup";

const fieldId = (field) => `setup-${field}`;

/**
 * The role setup form for a farmer or agent: what the server says is
 * missing, the answers so far, checking and saving them. Anyone else, or
 * anyone already set up, is sent to their home page.
 */
export function useRoleSetup(user, updateUser) {
  const navigate = useNavigate();
  const role = String(user?.role || "").toUpperCase();

  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [missingFields, setMissingFields] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [answers, setForm] = useState(() => initialSetupForm(user));
  const commissionRange = useCommissionRange(role === "AGENT");
  const form = {
    ...answers,
    commissionRate: answers.commissionRate ?? String(commissionRange.suggested),
  };

  useEffect(() => {
    let cancelled = false;

    const loadStatus = async () => {
      if (!needsRoleSetup(role)) {
        navigate(getHomePath(role), { replace: true });
        return;
      }

      try {
        const response = await authService.getRoleSetupStatus();
        if (cancelled) return;
        if (response?.roleSetupComplete) {
          navigate(getHomePath(role), { replace: true });
          return;
        }
        setMissingFields(Array.isArray(response?.missingFields) ? response.missingFields : []);
        setStatusError("");
      } catch (err) {
        if (cancelled) return;
        setStatusError(describeStatusLoadError(err));
      } finally {
        if (!cancelled) setStatusLoading(false);
      }
    };

    loadStatus();

    return () => {
      cancelled = true;
    };
  }, [navigate, role, attempt]);

  const retryStatus = () => {
    setStatusLoading(true);
    setStatusError("");
    setAttempt((n) => n + 1);
  };

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const showFieldErrors = (errors) => {
    setFieldErrors(errors);
    const first = getSetupFields(role).find((field) => errors[field]);
    if (first) document.getElementById(fieldId(first))?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const problems = validateRoleSetup(role, form, missingFields, commissionRange);
    if (Object.keys(problems).length) {
      setError("");
      showFieldErrors(problems);
      return;
    }

    setError("");
    setSaving(true);
    try {
      const response = await authService.completeRoleSetup(buildRoleSetupPayload(role, form));
      if (response?.user) updateUser(response.user);

      if (!response?.roleSetupComplete) {
        const stillMissing = response?.missingFields || [];
        setMissingFields(stillMissing);
        setError("Some details are still missing. Fill in the marked fields.");
        showFieldErrors(Object.fromEntries(stillMissing.map((field) => [field, describeMissingField(field)])));
        setSaving(false);
        return;
      }

      navigate(getHomePath(role), { replace: true });
    } catch (err) {
      const problem = describeSetupSaveError(err);
      setError(problem.message);
      if (problem.missingFields.length) {
        setMissingFields(problem.missingFields);
        showFieldErrors(Object.fromEntries(problem.missingFields.map((field) => [field, describeMissingField(field)])));
      }
      setSaving(false);
    }
  };

  const uploadingDocuments = role === "FARMER" && FARMER_DOCUMENTS.some(({ field }) => form[field]);

  return {
    role,
    statusLoading,
    statusError,
    retryStatus,
    missingFields,
    fieldErrors,
    error,
    saving,
    uploadingDocuments,
    form,
    commissionRange,
    setField,
    handleSubmit,
    fieldId,
  };
}
