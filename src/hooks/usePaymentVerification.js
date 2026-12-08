import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { paymentsService } from "@/lib";

const NO_NOTICE = { type: "", message: "" };

/**
 * Checks a buyer's online payment when they come back from Paystack, using
 * the reference in the address or the one checkout remembered, then reloads
 * their orders.
 */
export function usePaymentVerification({ enabled, fetchOrders }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [notice, setNotice] = useState(NO_NOTICE);

  useEffect(() => {
    const urlReference = searchParams.get("reference");
    const storedReference = sessionStorage.getItem("pendingPaymentReference");
    const reference = urlReference || storedReference;

    if (!reference || !enabled) return;

    let active = true;
    const verify = async () => {
      try {
        const response = await paymentsService.verifyPayment(reference);
        if (!active) return;

        setNotice({
          type: response?.status === "SUCCESS" ? "success" : "error",
          message: response?.message || "Payment verification completed.",
        });
        sessionStorage.removeItem("pendingPaymentReference");
        await fetchOrders();
        if (!active) return;

        if (urlReference) {
          searchParams.delete("reference");
          setSearchParams(searchParams, { replace: true });
        }
      } catch (err) {
        if (!active) return;
        setNotice({
          type: "error",
          message: err?.message || "Failed to verify payment.",
        });
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, [enabled, fetchOrders, searchParams, setSearchParams]);

  return { notice, dismiss: () => setNotice(NO_NOTICE) };
}
