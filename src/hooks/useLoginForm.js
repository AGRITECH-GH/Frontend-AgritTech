import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { authService } from "@/lib";
import { logger } from "@/lib/logger";
import { getSafeRedirect } from "@/lib/authRedirect";
import {
  EMPTY_LOGIN_FORM,
  describeLoginError,
  getLoginDestination,
  needsRoleSetupCheck,
  validateLogin,
} from "@/lib/loginForm";

const FIELD_IDS = { email: "login-email", password: "login-password" };

/**
 * The log-in form's state and submission. Once signed in, the user goes
 * straight on; the button keeps saying "Signing in…" until they do.
 */
export function useLoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = getSafeRedirect(location.search);

  const [form, setForm] = useState(EMPTY_LOGIN_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  // Set once this form signs the user in, so the page doesn't also treat
  // them as someone who arrived already signed in.
  const [signedIn, setSignedIn] = useState(false);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError("");
  };

  const goTo = ({ path, replace }) => navigate(path, replace ? { replace: true } : undefined);

  const sendOn = async (role) => {
    if (!needsRoleSetupCheck(role)) {
      goTo(getLoginDestination({ role, redirectPath }));
      return;
    }
    try {
      const status = await authService.getRoleSetupStatus();
      goTo(getLoginDestination({ role, redirectPath, roleSetupComplete: Boolean(status?.roleSetupComplete) }));
    } catch (err) {
      // RoleSetupRequired re-checks on the dashboard routes.
      logger.warn("Could not check role setup status:", err);
      goTo(getLoginDestination({ role, redirectPath }));
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const problems = validateLogin(form);
    const firstProblem = Object.keys(FIELD_IDS).find((field) => problems[field]);
    if (firstProblem) {
      setErrors(problems);
      document.getElementById(FIELD_IDS[firstProblem])?.focus();
      return;
    }
    setErrors({});
    setFormError("");
    setLoading(true);
    let response;
    try {
      response = await login(form.email.trim(), form.password, form.rememberMe);
    } catch (err) {
      setFormError(describeLoginError(err));
      setLoading(false);
      return;
    }
    setSignedIn(true);
    if (response?.user?.mustChangePassword) {
      navigate("/set-password", { replace: true });
      return;
    }
    await sendOn(response?.user?.role);
  };

  return { form, errors, formError, loading, signedIn, redirectPath, setField, submit };
}
