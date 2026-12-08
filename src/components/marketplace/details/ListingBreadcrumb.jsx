import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  getCategoryBrowsePath,
  getListingCategoryName,
  getListingTitle,
} from "@/lib/listingDetails";

const ListingBreadcrumb = ({ listing }) => (
  <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm">
    <Link
      to="/marketplace"
      className="text-primary hover:underline font-medium shrink-0"
    >
      Marketplace
    </Link>
    <ChevronRight className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
    <Link
      to={getCategoryBrowsePath(listing)}
      className="text-primary hover:underline font-medium"
    >
      {getListingCategoryName(listing) || "Products"}
    </Link>
    <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
    <span className="text-foreground font-medium" aria-current="page">
      {getListingTitle(listing)}
    </span>
  </nav>
);

export default ListingBreadcrumb;
