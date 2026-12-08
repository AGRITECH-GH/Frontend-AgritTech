import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CheckoutHeader from "@/components/checkout/CheckoutHeader";
import CheckoutError from "@/components/checkout/CheckoutError";
import DeliveryDetails from "@/components/checkout/DeliveryDetails";
import PaymentMethodPicker from "@/components/checkout/PaymentMethodPicker";
import OrderItems from "@/components/checkout/OrderItems";
import OrderTotals from "@/components/checkout/OrderTotals";
import { transition } from "@/motionConfig";
import { useAuth } from "@/context/useAuth";
import { useCart } from "@/hooks/useCart";
import { usePlaceOrder } from "@/hooks/usePlaceOrder";
import { calculateSubtotal, calculateTax } from "@/lib/cartPricing";

export default function Checkout() {
  const { user } = useAuth();
  const { cart } = useCart();
  const checkout = usePlaceOrder(user);

  const items = cart?.items ?? [];
  const subtotal = calculateSubtotal(items);
  const tax = calculateTax(subtotal);
  const total = subtotal + tax;

  return (
    <div className="min-h-screen bg-[#f5f6f1] text-foreground">
      <Navbar minimal />
      <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
        <CheckoutHeader />

        {checkout.errorMsg && <CheckoutError message={checkout.errorMsg} />}

        <form onSubmit={checkout.handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
            <div className="space-y-5">
              <DeliveryDetails
                deliveryAddress={checkout.deliveryAddress}
                onDeliveryAddressChange={checkout.setDeliveryAddress}
                notes={checkout.notes}
                onNotesChange={checkout.setNotes}
              />
              <PaymentMethodPicker
                paymentMethod={checkout.paymentMethod}
                onChange={checkout.setPaymentMethod}
                needsVerifiedEmail={checkout.needsVerifiedEmail}
              />
            </div>

            <motion.aside
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: 0.08 }}
              className="space-y-4"
            >
              <OrderItems items={items} />
              <OrderTotals
                subtotal={subtotal}
                tax={tax}
                total={total}
                isPlacing={checkout.isPlacing}
                canPlaceOrder={items.length > 0}
              />
            </motion.aside>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
