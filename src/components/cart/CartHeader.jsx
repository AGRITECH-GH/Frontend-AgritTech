import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { transition } from "@/motionConfig";

const CHECKOUT_STEPS = ["Cart", "Address", "Payment"];
const ACTIVE_STEP = "Cart";

const CartHeader = () => (
  <motion.section
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={transition}
    className="mb-6 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
  >
    <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700">
          <ShoppingCart className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Cart
          </h1>
          <p className="text-sm text-muted">
            Review your items, validate, then checkout.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#f6f8ef] p-2 text-xs sm:text-sm">
        {CHECKOUT_STEPS.map((step, index) => (
          <div
            key={step}
            className={
              step === ACTIVE_STEP
                ? "rounded-xl bg-primary px-3 py-2 text-center font-semibold text-white"
                : "rounded-xl px-3 py-2 text-center font-medium text-muted"
            }
          >
            {`${index + 1}. ${step}`}
          </div>
        ))}
      </div>
    </div>
  </motion.section>
);

export default CartHeader;
