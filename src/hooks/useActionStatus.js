import { useCallback, useState } from "react";

const IDLE = { loading: false, message: "", error: "" };

/**
 * Loading, success message and error for one async action on a form.
 * run() resolves to the action's result, or undefined when it failed.
 * Messages stay until the next run, so none disappears before it is read.
 */
export const useActionStatus = () => {
  const [status, setStatus] = useState(IDLE);

  const fail = useCallback((error) => setStatus({ ...IDLE, error }), []);

  const run = async (action, { successMessage, failureMessage }) => {
    setStatus({ ...IDLE, loading: true });
    try {
      const response = await action();
      setStatus({ ...IDLE, message: response?.message || successMessage });
      return response ?? {};
    } catch (err) {
      fail(err?.message || failureMessage);
      return undefined;
    }
  };

  return { ...status, run, fail };
};
