import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStartPayment } from "@/hooks/useStartPayment";

/** For an online order that isn't paid yet: start the payment again. */
export default function PayNow({ orderId }) {
  const payment = useStartPayment(orderId);
  return (
    <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
      <p className="font-semibold">This order isn't paid yet.</p>
      <p className="mt-0.5">Pay online with Paystack to complete it.</p>
      {payment.error && (
        <p role="alert" className="mt-2 font-medium text-red-700">
          {payment.error}
        </p>
      )}
      <Button type="button" size="sm" onClick={payment.start} disabled={payment.starting} className="mt-3">
        <CreditCard aria-hidden="true" className="mr-2 h-4 w-4" />
        {payment.starting ? "Opening payment…" : "Pay now"}
      </Button>
    </div>
  );
}
