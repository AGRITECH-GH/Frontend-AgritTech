import { useEffect, useId, useState } from "react";
import { Percent } from "lucide-react";
import agentsService from "@/lib/agentsService";
import { describeCommissionProblem } from "@/lib/commissionRange";
import { useActionStatus } from "@/hooks/useActionStatus";
import { useCommissionRange } from "@/hooks/useCommissionRange";
import StatusMessage from "./StatusMessage";
import SubmitButton from "./SubmitButton";

/** Shows an agent their commission rate and lets them change it within the allowed range. */
const CommissionRateForm = () => {
  const hintId = useId();
  const range = useCommissionRange(true);
  const [currentRate, setCurrentRate] = useState(null);
  const [rate, setRate] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const status = useActionStatus();

  useEffect(() => {
    let cancelled = false;

    agentsService
      .getMyCommission()
      .then(({ commissionRate }) => {
        if (cancelled) return;
        setCurrentRate(Number(commissionRate));
        setRate(String(Number(commissionRate)));
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = describeCommissionProblem(rate, range);
    if (problem) {
      status.fail(problem);
      return;
    }
    const response = await status.run(() => agentsService.updateCommissionRate(Number(rate)), {
      successMessage: "Commission rate updated",
      failureMessage: "Failed to update your commission rate.",
    });
    if (response) setCurrentRate(Number(rate));
  };

  const isLoading = currentRate === null && !loadFailed;
  const isUnchanged = rate.trim() !== "" && Number(rate) === currentRate;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Commission Rate</h2>
      <p className="mb-3 text-sm text-gray-500">
        {loadFailed
          ? "We couldn't load your current rate. You can still set a new one."
          : `Current rate: ${isLoading ? "…" : `${currentRate}%`}`}
      </p>

      <label className="block text-sm text-gray-700">
        New rate (%)
        <input
          type="text"
          inputMode="decimal"
          value={rate}
          onChange={(event) => setRate(event.target.value)}
          disabled={isLoading}
          aria-describedby={hintId}
          className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus:border-primary/50"
        />
      </label>
      <p id={hintId} className="mt-1 text-xs text-gray-500">
        From {range.min}% to {range.max}% of your farmers&apos; sales. A new rate applies to sales
        delivered from now on.
      </p>

      <SubmitButton disabled={isLoading || status.loading || isUnchanged}>
        <Percent size={15} />
        {status.loading ? "Updating..." : "Update rate"}
      </SubmitButton>
      <StatusMessage status={status} />
    </form>
  );
};

export default CommissionRateForm;
