import { motion } from "framer-motion";
import { ShoppingCart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const EmptyCart = ({ onContinueShopping }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-3xl border border-border/60 bg-white p-8 text-center"
  >
    <ShoppingCart className="mx-auto mb-4 h-12 w-12 text-gray-300" />
    <h3 className="text-lg font-semibold text-gray-900">Your cart is empty</h3>
    <p className="mt-2 text-sm text-gray-500 mb-6">
      Add items from the marketplace to get started
    </p>
    <Button type="button" onClick={onContinueShopping} className="h-11 px-6">
      Continue Shopping
      <ArrowRight size={16} className="ml-2" />
    </Button>
  </motion.div>
);

export default EmptyCart;
