import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { buttonClassName } from "@/components/ui/buttonClassName";
import { describeNoOrders } from "@/lib/orderList";

const Message = ({ title = "No orders found", text }) => (
  <>
    <h2 className="text-lg font-semibold text-foreground">{title}</h2>
    <p className="mt-2 text-sm text-muted">{text}</p>
  </>
);

/** Farmers' empty state: no orders, or none with the chosen status. */
export function FarmerNoOrders({ statusFilter }) {
  return (
    <div className="rounded-3xl border border-border/60 bg-white py-16 text-center">
      <ShoppingBag aria-hidden="true" className="mx-auto mb-4 h-12 w-12 text-gray-300" />
      <Message text={statusFilter ? describeNoOrders(statusFilter) : "When buyers order your listings, they'll appear here."} />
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
      <ShoppingBag aria-hidden="true" className="mb-4 h-12 w-12 text-gray-300" />
      <Message text={describeNoOrders(statusFilter)} />
      {showMarketplaceLink && (
        <Link to="/marketplace" className={buttonClassName({ size: "sm", className: "mt-5" })}>
          Browse Marketplace
        </Link>
      )}
    </motion.div>
  );
}

/** An order address that leads nowhere: a wrong link, or someone else's order. */
export function OrderNotFound() {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-border/60 bg-white py-16 text-center">
      <ShoppingBag aria-hidden="true" className="mb-4 h-12 w-12 text-gray-300" />
      <Message
        title="We couldn't find that order"
        text="The link may be wrong, or the order belongs to another account."
      />
      <Link to="/orders" className={buttonClassName({ size: "sm", className: "mt-5" })}>
        See all orders
      </Link>
    </div>
  );
}
