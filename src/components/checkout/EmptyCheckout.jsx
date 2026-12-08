import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { buttonClassName } from "@/components/ui/buttonClassName";

const EmptyCheckout = () => (
  <div className="rounded-3xl border border-border/60 bg-white p-8 text-center shadow-sm">
    <ShoppingBag aria-hidden="true" className="mx-auto mb-3 h-8 w-8 text-primary" />
    <h2 className="font-semibold text-foreground">Your cart is empty</h2>
    <p className="mt-1 text-sm text-muted">Add produce from the marketplace, then come back to check out.</p>
    <div className="mt-4 flex flex-wrap justify-center gap-3">
      <Link to="/marketplace" className={buttonClassName()}>
        Browse the marketplace
      </Link>
      <Link to="/orders" className={buttonClassName({ variant: "outline" })}>
        See your orders
      </Link>
    </div>
  </div>
);

export default EmptyCheckout;
