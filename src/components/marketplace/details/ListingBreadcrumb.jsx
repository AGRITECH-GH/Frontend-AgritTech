import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { getListingCategoryName, getListingTitle } from "@/lib/listingDetails";

const ListingBreadcrumb = ({ listing }) => {
  const category = getListingCategoryName(listing);

  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm">
      <Link
        to="/"
        className="text-primary hover:underline font-medium shrink-0"
      >
        Marketplace
      </Link>
      <ChevronRight className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
      <Link
        to={`/?category=${category}`}
        className="text-primary hover:underline font-medium"
      >
        {category || "Products"}
      </Link>
      <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
      <span className="text-foreground font-medium">
        {getListingTitle(listing)}
      </span>
    </nav>
  );
};

export default ListingBreadcrumb;
