import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ordersService, paymentsService } from "@/lib";
import {
  DEFAULT_PAYMENT_METHOD,
  buildOrderRequest,
  forgetPendingPayment,
  isOnlinePayment,
  readOrderId,
  rememberPendingPayment,
} from "@/lib/checkout";

const isEmailVerified = (user) =>
  Boolean(user?.isEmailVerified || user?.emailVerified || user?.verified || user?.isVerified);

/**
 * The checkout form: delivery details, payment method, and placing the
 * order. An online payment hands the buyer over to Paystack; otherwise the
 * new order opens.
 */
export function usePlaceOrder(user) {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState(DEFAULT_PAYMENT_METHOD);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [isPlacing, setIsPlacing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const requiresOnlinePayment = isOnlinePayment(paymentMethod);
  const needsVerifiedEmail = requiresOnlinePayment && !isEmailVerified(user);

  const payOnline = async (orderId) => {
    const payment = await paymentsService.initializePayment({ orderId });
    if (!payment?.paymentUrl) {
      throw new Error("Payment initialization failed.");
    }
    rememberPendingPayment({ orderId, reference: payment?.reference || "", method: paymentMethod });
    window.location.assign(payment.paymentUrl);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      setErrorMsg("Delivery address is required.");
      return;
    }
    if (needsVerifiedEmail) {
      setErrorMsg("Verify your email before paying online.");
      return;
    }
    setErrorMsg("");
    setIsPlacing(true);
    try {
      const response = await ordersService.placeOrder(
        buildOrderRequest({ paymentMethod, deliveryAddress, notes }),
      );
      const orderId = readOrderId(response);

      if (requiresOnlinePayment && orderId) {
        await payOnline(orderId);
        return;
      }

      navigate(orderId ? `/orders/${orderId}` : "/orders");
    } catch (err) {
      forgetPendingPayment();
      setErrorMsg(err?.message || "Failed to place order. Please try again.");
    } finally {
      setIsPlacing(false);
    }
  };

  return {
    paymentMethod,
    setPaymentMethod,
    deliveryAddress,
    setDeliveryAddress,
    notes,
    setNotes,
    isPlacing,
    errorMsg,
    needsVerifiedEmail,
    handleSubmit,
  };
}
