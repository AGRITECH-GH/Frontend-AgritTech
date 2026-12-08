import { useEffect, useRef, useState } from "react";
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

const REDIRECT_DELAY_MS = 800;

/**
 * The log-in form's state and submission. After signing in it shows the
 * welcome screen briefly, then sends the user on.
 */
export function useLoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = getSafeRedirect(location.search);

  const [form, setForm] = useState(EMPTY_LOGIN_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const redirectTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(redirectTimerRef.current), []);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const goTo = ({ path, replace }) => navigate(path, replace ? { replace: true } : undefined);

  const sendOn = (role) => {
    if (!needsRoleSetupCheck(role)) {
      goTo(getLoginDestination({ role, redirectPath }));
      return;
    }
    authService
      .getRoleSetupStatus()
      .then((status) =>
        goTo(getLoginDestination({ role, redirectPath, roleSetupComplete: Boolean(status?.roleSetupComplete) })),
      )
      .catch((err) => {
        // RoleSetupRequired re-checks on the dashboard route.
        logger.warn("Could not check role setup status:", err);
        goTo(getLoginDestination({ role, redirectPath }));
      });
  };

  const submit = async (event) => {
    event.preventDefault();
    const problems = validateLogin(form);
    if (Object.keys(problems).length > 0) {
      setErrors(problems);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const response = await login(form.email, form.password);
      setSuccess(true);
      redirectTimerRef.current = setTimeout(() => sendOn(response.user.role), REDIRECT_DELAY_MS);
    } catch (err) {
      setErrors({ password: describeLoginError(err) });
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    errors,
    loading,
    success,
    redirectPath,
    setField,
    submit,
    cancelRedirect: () => clearTimeout(redirectTimerRef.current),
  };
}
