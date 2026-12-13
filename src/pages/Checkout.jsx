import { motion } from "framer-motion";
import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";
import Footer from "@/components/Footer";
import CheckoutHeader from "@/components/checkout/CheckoutHeader";
import CheckoutError from "@/components/checkout/CheckoutError";
import CheckoutSkeleton from "@/components/checkout/CheckoutSkeleton";
import CartLoadError from "@/components/checkout/CartLoadError";
import EmptyCheckout from "@/components/checkout/EmptyCheckout";
import VerifyEmailNotice from "@/components/checkout/VerifyEmailNotice";
import DeliveryDetails from "@/components/checkout/DeliveryDetails";
import PaymentMethodPicker from "@/components/checkout/PaymentMethodPicker";
import OrderItems from "@/components/checkout/OrderItems";
import OrderTotals from "@/components/checkout/OrderTotals";
import { transition } from "@/motionConfig";
import { useAuth } from "@/context/useAuth";
import { useCart } from "@/hooks/useCart";
import { usePlaceOrder } from "@/hooks/usePlaceOrder";
import { calculateSubtotal } from "@/lib/cartPricing";

const CheckoutForm = ({ items, user }) => {
  const checkout = usePlaceOrder(user);
  const total = calculateSubtotal(items);

  return (
    <>
      {!checkout.emailVerified && <VerifyEmailNotice email={user?.email} />}
      {checkout.error.message && <CheckoutError error={checkout.error} onDismiss={checkout.dismissError} />}

      <form onSubmit={checkout.handleSubmit} noValidate>
        <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
          <div className="min-w-0 space-y-5">
            <DeliveryDetails
              deliveryAddress={checkout.deliveryAddress}
              onDeliveryAddressChange={checkout.setDeliveryAddress}
              notes={checkout.notes}
              onNotesChange={checkout.setNotes}
              errors={checkout.fieldErrors}
            />
            <PaymentMethodPicker paymentMethod={checkout.paymentMethod} onChange={checkout.setPaymentMethod} />
          </div>

          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: 0.08 }}
            className="min-w-0 space-y-4"
          >
            <OrderItems items={items} />
            <OrderTotals
              total={total}
              isPlacing={checkout.isPlacing}
              payingOnline={checkout.payingOnline}
              canPlaceOrder={checkout.emailVerified}
            />
          </motion.aside>
        </div>
      </form>
    </>
  );
};

const CheckoutBody = () => {
  const { user } = useAuth();
  const { cart, loading, error, fetchCart } = useCart();
  const items = cart?.items ?? [];

  if (error && !cart) return <CartLoadError onRetry={fetchCart} />;
  if (loading || !cart) return <CheckoutSkeleton />;
  if (items.length === 0) return <EmptyCheckout />;
  return <CheckoutForm items={items} user={user} />;
};

export default function Checkout() {
  return (
    <div className="min-h-screen bg-[#f5f6f1] text-foreground">
      <MarketplaceNavbar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
        <CheckoutHeader />
        <CheckoutBody />
      </main>
      <Footer />
    </div>
  );
}
