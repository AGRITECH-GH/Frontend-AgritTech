import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

/** The way back from one order's page to the whole list. */
export default function AllOrdersLink() {
  return (
    <Link
      to="/orders"
      className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
    >
      <ChevronLeft aria-hidden="true" className="h-4 w-4" />
      All orders
    </Link>
  );
}
