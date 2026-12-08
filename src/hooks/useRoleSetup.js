import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "@/lib";
import { getHomePath } from "@/lib/roleHome";
import { buildRoleSetupPayload, initialSetupForm, needsRoleSetup } from "@/lib/roleSetup";

/**
 * The role setup form for a farmer or agent: what the server says is
 * missing, the answers so far, and saving them. Anyone else, or anyone
 * already set up, is sent to their home page.
 */
export function useRoleSetup(user, updateUser) {
  const navigate = useNavigate();
  const role = String(user?.role || "").toUpperCase();

  const [statusLoading, setStatusLoading] = useState(true);
  const [missingFields, setMissingFields] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => initialSetupForm(user));

  const goHome = () => navigate(getHomePath(role), { replace: true });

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

        setMissingFields(Array.isArray(response?.missingFields) ? response.missingFields : []);

        if (response?.roleSetupComplete) {
          navigate(getHomePath(role), { replace: true });
          return;
        }
      } catch (err) {
        if (cancelled) return;
        setError(err?.message || "Failed to load setup status.");
      } finally {
        if (!cancelled) setStatusLoading(false);
      }
    };

    loadStatus();

    return () => {
      cancelled = true;
    };
  }, [navigate, role]);

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const response = await authService.completeRoleSetup(buildRoleSetupPayload(role, form));

      if (response?.user) {
        updateUser(response.user);
      }

      if (!response?.roleSetupComplete) {
        setMissingFields(response?.missingFields || []);
        setError("Some required information is still missing.");
        return;
      }

      goHome();
    } catch (err) {
      setError(err?.message || "Failed to complete setup.");
    } finally {
      setSaving(false);
    }
  };

  return { role, statusLoading, missingFields, error, saving, form, setField, handleSubmit };
}
