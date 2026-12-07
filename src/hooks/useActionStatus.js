import { useCallback, useEffect, useRef, useState } from "react";

const IDLE = { loading: false, message: "", error: "" };

/**
 * Loading, success message and error for one async action on a form.
 * run() resolves to the action's result, or undefined when it failed.
 * With clearMessageAfterMs, that run's success message hides itself
 * after the delay.
 */
export const useActionStatus = () => {
  const [status, setStatus] = useState(IDLE);
  const clearTimer = useRef(null);
  useEffect(() => () => clearTimeout(clearTimer.current), []);

  const fail = useCallback((error) => setStatus({ ...IDLE, error }), []);

  const succeed = (message, clearMessageAfterMs) => {
    setStatus({ ...IDLE, message });
    if (!clearMessageAfterMs) return;
    clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(
      () => setStatus((current) => (current.message ? { ...current, message: "" } : current)),
      clearMessageAfterMs,
    );
  };

  const run = async (action, { successMessage, failureMessage, clearMessageAfterMs }) => {
    setStatus({ ...IDLE, loading: true });
    try {
      const response = await action();
      succeed(response?.message || successMessage, clearMessageAfterMs);
      return response ?? {};
    } catch (err) {
      fail(err?.message || failureMessage);
      return undefined;
    }
  };

  return { ...status, run, fail };
};
