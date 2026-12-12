import { useState } from "react";
import {
  EMPTY_REGISTRATION,
  buildRegistrationPayload,
  checkDocument,
  describeRegistrationError,
  firstProblemField,
  validateRegistration,
  validateRegistrationField,
} from "@/lib/farmerRegistration";

const isFilled = (value) => (typeof value === "string" ? value.trim() !== "" : Boolean(value));

/**
 * The register-a-farmer form: its values and problems, and sending it.
 * Fields are checked when the agent leaves them (once something's typed)
 * and all together on submit, which moves focus to the first problem.
 */
export function useFarmerRegistration({ onSubmit, onInvalid }) {
  const [values, setValues] = useState(EMPTY_REGISTRATION);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const setError = (field, message) => setErrors((prev) => ({ ...prev, [field]: message }));

  const change = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setError(field, "");
    setSubmitError("");
  };

  const leave = (field) => {
    if (isFilled(values[field])) setError(field, validateRegistrationField(field, values));
  };

  const chooseDocument = (field, file) => {
    const problem = checkDocument(file);
    if (problem) {
      setValues((prev) => ({ ...prev, [field]: null }));
      setError(field, problem);
      return;
    }
    change(field, file);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    const problems = validateRegistration(values);
    const first = firstProblemField(problems);
    setErrors(problems);
    if (first) {
      onInvalid?.(first);
      return;
    }

    const result = await onSubmit(buildRegistrationPayload(values));
    if (result?.success) return;

    const { field, message } = describeRegistrationError(result);
    if (field) {
      setError(field, message);
      onInvalid?.(field);
    } else {
      setSubmitError(message);
    }
  };

  return { values, errors, submitError, change, leave, chooseDocument, submit };
}
