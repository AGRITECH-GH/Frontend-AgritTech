import { useState } from "react";
import { describePaymentStartError, forgetPendingPayment, startOnlinePayment } from "@/lib/checkout";

/** Sends the buyer to Paystack to pay for an unpaid online order. */
export function useStartPayment(orderId) {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const start = async () => {
    if (starting) return;
    setStarting(true);
    setError("");
    try {
      await startOnlinePayment(orderId);
      // The browser is leaving for Paystack; the button stays busy.
    } catch (err) {
      forgetPendingPayment();
      setError(describePaymentStartError(err));
      setStarting(false);
    }
  };

  return { start, starting, error };
}
