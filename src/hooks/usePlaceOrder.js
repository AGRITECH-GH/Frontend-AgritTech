import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ordersService } from "@/lib";
import { isEmailVerified } from "@/lib/userProfile";
import {
  DEFAULT_PAYMENT_METHOD,
  buildOrderRequest,
  describePlaceOrderError,
  forgetPendingPayment,
  isOnlinePayment,
  readOrderId,
  startOnlinePayment,
  validateCheckoutDetails,
} from "@/lib/checkout";

const NO_ERROR = { message: "", issues: [] };

const FIELD_ORDER = ["deliveryAddress", "notes"];

/**
 * The checkout form: delivery details, payment method, and placing the
 * order. An online payment hands the buyer over to Paystack; otherwise, or
 * when the payment can't start, the new order opens with a message.
 */
export function usePlaceOrder(user) {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState(DEFAULT_PAYMENT_METHOD);
  const [deliveryAddress, setDeliveryAddressValue] = useState("");
  const [notes, setNotesValue] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState(NO_ERROR);

  const emailVerified = isEmailVerified(user);
  const payingOnline = isOnlinePayment(paymentMethod);

  const clearFieldError = (field) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const setDeliveryAddress = (value) => {
    setDeliveryAddressValue(value);
    clearFieldError("deliveryAddress");
  };

  const setNotes = (value) => {
    setNotesValue(value);
    clearFieldError("notes");
  };

  const openOrder = (orderId, notice) =>
    navigate(orderId ? `/orders/${orderId}` : "/orders", { state: { paymentNotice: notice } });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isPlacing || !emailVerified) return;

    const problems = validateCheckoutDetails({ deliveryAddress, notes });
    if (Object.keys(problems).length) {
      setFieldErrors(problems);
      const first = FIELD_ORDER.find((field) => problems[field]);
      document.getElementById(`checkout-${first}`)?.focus();
      return;
    }

    setError(NO_ERROR);
    setIsPlacing(true);
    let orderId = "";
    try {
      const response = await ordersService.placeOrder(
        buildOrderRequest({ paymentMethod, deliveryAddress, notes }),
      );
      orderId = readOrderId(response);
    } catch (err) {
      setError(describePlaceOrderError(err));
      setIsPlacing(false);
      return;
    }

    if (!payingOnline || !orderId) {
      openOrder(orderId, { type: "success", message: "Your order was placed." });
      return;
    }

    try {
      await startOnlinePayment(orderId);
      // The browser is leaving for Paystack; the button stays busy.
    } catch {
      forgetPendingPayment();
      openOrder(orderId, {
        type: "error",
        message: "Your order was placed, but the payment couldn't start. Use Pay now on the order to try again.",
      });
    }
  };

  return {
    paymentMethod,
    setPaymentMethod,
    payingOnline,
    deliveryAddress,
    setDeliveryAddress,
    notes,
    setNotes,
    fieldErrors,
    isPlacing,
    error,
    dismissError: () => setError(NO_ERROR),
    emailVerified,
    handleSubmit,
  };
}
