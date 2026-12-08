import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { transition } from "@/motionConfig";

const CheckoutHeader = () => (
  <motion.section
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={transition}
    className="mb-6 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
  >
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
        <ShoppingBag aria-hidden="true" className="h-5 w-5" />
      </div>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Checkout</h1>
        <p className="text-sm text-muted">Confirm where your order goes and how you'll pay.</p>
      </div>
    </div>
  </motion.section>
);

export default CheckoutHeader;
