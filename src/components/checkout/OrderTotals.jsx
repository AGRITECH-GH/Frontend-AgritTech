import { Link } from "react-router-dom";
import { ArrowRight, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCartCurrency } from "@/lib/cartPricing";

const placeOrderLabel = ({ isPlacing, payingOnline, total }) => {
  if (isPlacing) return payingOnline ? "Opening payment…" : "Placing order…";
  return payingOnline ? `Place order and pay ${formatCartCurrency(total)}` : "Place order";
};

const OrderTotals = ({ total, isPlacing, payingOnline, canPlaceOrder }) => (
  <section aria-labelledby="checkout-total-title" className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
    <div className="flex items-baseline justify-between gap-3">
      <h2 id="checkout-total-title" className="font-semibold text-foreground">Total</h2>
      <span className="text-lg font-bold text-primary">{formatCartCurrency(total)}</span>
    </div>
    <p className="mt-2 flex items-start gap-2 text-xs text-muted">
      <Truck aria-hidden="true" className="h-4 w-4 shrink-0" />
      Delivery is arranged with the farmer and isn't included in this total.
    </p>

    <Button type="submit" disabled={isPlacing || !canPlaceOrder} className="mt-4 w-full">
      {placeOrderLabel({ isPlacing, payingOnline, total })}
      {!isPlacing && <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />}
    </Button>

    <Link
      to="/cart"
      className="mt-3 block text-center text-sm font-medium text-primary transition-colors hover:text-green-700"
    >
      ← Back to cart
    </Link>
  </section>
);

export default OrderTotals;
