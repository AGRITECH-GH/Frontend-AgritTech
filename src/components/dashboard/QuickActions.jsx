import { Link } from "react-router-dom";
import { BookOpen, Plus } from "lucide-react";

/** The two things farmers do most from the dashboard. */
const QuickActions = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <Link
      to="/farmer/inventory/add-product"
      className="flex items-center gap-4 rounded-2xl bg-primary px-6 py-5 text-left transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
        <Plus className="h-5 w-5 text-white" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-base font-bold text-white">Add a product</span>
        <span className="block text-sm text-white/80">List your crops for sale or barter</span>
      </span>
    </Link>

    <Link
      to="/farmer/ledger"
      className="flex items-center gap-4 rounded-2xl bg-white px-6 py-5 text-left shadow-sm transition-shadow hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50">
        <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-base font-bold text-foreground">Open your ledger</span>
        <span className="block text-sm text-muted">Track payments and sales</span>
      </span>
    </Link>
  </div>
);

export default QuickActions;
