import { useEffect, useState } from "react";
import { paymentsService } from "@/lib";
import { readPaymentStatus } from "@/lib/orderList";
import { logger } from "@/lib/logger";

/** An online order's payment status, fetched once its details are open. */
export function useOrderPaymentStatus(orderId, enabled) {
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !orderId) return;

    let active = true;
    const loadPaymentStatus = async () => {
      setPaymentLoading(true);
      try {
        const response = await paymentsService.getPaymentStatus(orderId);
        if (!active) return;
        setPaymentStatus(readPaymentStatus(response));
      } catch (err) {
        logger.warn("Could not load payment status:", err);
        if (!active) return;
        setPaymentStatus("");
      } finally {
        if (active) {
          setPaymentLoading(false);
        }
      }
    };

    loadPaymentStatus();
    return () => {
      active = false;
    };
  }, [enabled, orderId]);

  return { paymentStatus, paymentLoading };
}
