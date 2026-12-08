import { Link } from "react-router-dom";
import { Store } from "lucide-react";

/** Shown to the seller instead of the buying controls on their own listing. */
const OwnListingNotice = ({ isPublished }) => (
  <div className="rounded-xl border border-border/60 bg-[#f9faf7] p-4 text-sm">
    <p className="flex items-center gap-2 font-semibold text-foreground">
      <Store className="h-4 w-4 text-primary" aria-hidden="true" />
      This is your listing
    </p>
    <p className="mt-1 text-muted">
      {isPublished
        ? "This is how buyers see it."
        : "It isn't published, so only you can see this page."}
    </p>
    <Link
      to="/farmer/inventory"
      className="mt-3 inline-block font-semibold text-primary hover:underline"
    >
      Manage in inventory
    </Link>
  </div>
);

export default OwnListingNotice;
