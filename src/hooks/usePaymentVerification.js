import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { paymentsService } from "@/lib";
import { isPaymentVerified } from "@/lib/orderList";

const NO_NOTICE = { type: "", message: "" };

/**
 * Shows the message checkout leaves when it opens the new order, and checks
 * a buyer's online payment when they come back from Paystack, using
 * the reference in the address or the one checkout remembered, then reloads
 * their orders.
 */
export function usePaymentVerification({ enabled, fetchOrders }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(() => location.state?.paymentNotice || NO_NOTICE);

  // Shown once: reloading the page shouldn't bring the message back.
  const hasStateNotice = Boolean(location.state?.paymentNotice);
  useEffect(() => {
    if (hasStateNotice) {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  }, [hasStateNotice, navigate, location.pathname, location.search]);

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

        const verified = isPaymentVerified(response);
        setNotice({
          type: verified ? "success" : "error",
          message: verified
            ? "Your payment went through."
            : response?.message || "We couldn't confirm your payment.",
        });
        sessionStorage.removeItem("pendingPaymentReference");
        await fetchOrders();
        if (!active) return;

        if (urlReference) {
          searchParams.delete("reference");
          setSearchParams(searchParams, { replace: true });
        }
      } catch (err) {
        // Once the server has answered, asking again won't change the
        // answer; only a lost connection is worth retrying on a later visit.
        if (err?.status) {
          sessionStorage.removeItem("pendingPaymentReference");
          if (urlReference) {
            searchParams.delete("reference");
            setSearchParams(searchParams, { replace: true });
          }
        }
        if (!active) return;
        setNotice({
          type: "error",
          message: err?.status
            ? `${err.message || "Payment failed"}. If money left your account, contact support with your order number.`
            : "We couldn't check your payment. Check your connection and reload the page.",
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
