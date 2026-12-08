import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describeNoOrders } from "@/lib/orderList";

const Message = ({ statusFilter }) => (
  <>
    <h3 className="text-lg font-semibold text-foreground">
      No orders found
    </h3>
    <p className="mt-2 text-sm text-muted">{describeNoOrders(statusFilter)}</p>
  </>
);

/** Farmers' empty state: no orders, or none with the chosen status. */
export function FarmerNoOrders({ statusFilter }) {
  return (
    <div className="rounded-3xl border border-border/60 bg-white py-16 text-center">
      <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-gray-300" />
      <Message statusFilter={statusFilter} />
    </div>
  );
}

/** Buyers' empty state, which points buyers back to the marketplace. */
export function BuyerNoOrders({ statusFilter, showMarketplaceLink }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center rounded-3xl border border-border/60 bg-white py-16 text-center"
    >
      <ShoppingBag className="mb-4 h-12 w-12 text-gray-300" />
      <Message statusFilter={statusFilter} />
      {showMarketplaceLink && (
        <Link to="/marketplace" className="mt-5">
          <Button size="sm">Browse Marketplace</Button>
        </Link>
      )}
    </motion.div>
  );
}
