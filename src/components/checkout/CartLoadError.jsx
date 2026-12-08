import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const CartLoadError = ({ onRetry }) => (
  <div role="alert" className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
    <AlertCircle aria-hidden="true" className="mx-auto mb-3 h-8 w-8 text-red-500" />
    <p className="font-semibold text-foreground">We couldn't load your cart.</p>
    <p className="mt-1 text-sm text-muted">Check your connection and try again.</p>
    <Button type="button" variant="outline" onClick={onRetry} className="mt-4">
      Try again
    </Button>
  </div>
);

export default CartLoadError;
