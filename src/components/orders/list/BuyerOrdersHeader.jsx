import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingBag, ChevronRight } from "lucide-react";
import { buttonClassName } from "@/components/ui/buttonClassName";
import { transition } from "@/motionConfig";

/** The buyer view's title card; buyers also get a way back to the marketplace. */
export default function BuyerOrdersHeader({ isBuyer }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
      className="mb-6 overflow-hidden rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700">
            <ShoppingBag aria-hidden="true" className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              My Orders
            </h1>
            <p className="text-sm text-muted">
              {isBuyer ? "Track and manage your orders" : "Orders for your listings"}
            </p>
          </div>
        </div>
        {isBuyer && (
          <Link to="/marketplace" className={buttonClassName({ size: "sm", className: "self-start sm:self-auto" })}>
            Shop More
            <ChevronRight aria-hidden="true" className="ml-1 h-4 w-4" />
          </Link>
        )}
      </div>
    </motion.section>
  );
}
