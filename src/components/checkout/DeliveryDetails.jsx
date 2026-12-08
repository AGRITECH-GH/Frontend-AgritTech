import { motion } from "framer-motion";
import { FileText, MapPin } from "lucide-react";
import { transition } from "@/motionConfig";

const FIELD_CLASS =
  "w-full rounded-xl border border-border bg-[#f8faf4] text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus:border-primary";

const DeliveryDetails = ({ deliveryAddress, onDeliveryAddressChange, notes, onNotesChange }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={transition}
    className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
  >
    <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
      <MapPin className="h-4 w-4 text-primary" />
      Delivery Address
    </h2>

    <label className="block text-sm text-muted">
      Full address
      <textarea
        rows={3}
        value={deliveryAddress}
        onChange={(e) => onDeliveryAddressChange(e.target.value)}
        placeholder="e.g. 12 Nkrumah Ave, Accra, Ghana"
        required
        className={`mt-1 ${FIELD_CLASS} px-3 py-2.5`}
      />
    </label>

    <label className="mt-3 block text-sm text-muted">
      Notes (optional)
      <div className="relative mt-1">
        <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="e.g. Please call before delivery"
          className={`${FIELD_CLASS} py-2.5 pl-10 pr-3`}
        />
      </div>
    </label>
  </motion.div>
);

export default DeliveryDetails;
