import { Link } from "react-router-dom";

/** The load error, or a note that the listing is gone, in place of the page body. */
const ListingUnavailable = ({ error, message = "Listing not available." }) =>
  error ? (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
      {error}
    </div>
  ) : (
    <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center">
      <p className="text-base font-medium text-foreground">
        {message}
      </p>
      <Link
        to="/marketplace"
        className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
      >
        Browse marketplace
      </Link>
    </div>
  );

export default ListingUnavailable;
