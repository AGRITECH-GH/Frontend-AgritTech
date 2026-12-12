import { useMemo, useState } from "react";
import {
  EMPTY_REGISTRATION,
  buildRegistrationPayload,
  isRegistrationComplete,
  validateRegistration,
} from "@/lib/farmerRegistration";

/** The register-a-farmer form: its values, problems, and sending it. */
export function useFarmerRegistration({ onSubmit, onClose }) {
  const [values, setValues] = useState(EMPTY_REGISTRATION);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const isComplete = useMemo(() => isRegistrationComplete(values), [values]);

  const change = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    if (submitError) setSubmitError("");
  };

  const close = () => {
    setErrors({});
    setSubmitError("");
    onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    const problems = validateRegistration(values);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    const result = await onSubmit(buildRegistrationPayload(values));
    if (result?.success) {
      setValues(EMPTY_REGISTRATION);
      return;
    }
    setSubmitError(result?.message || "Unable to register farmer. Please try again.");
  };

  return { values, errors, submitError, isComplete, change, close, submit };
}
