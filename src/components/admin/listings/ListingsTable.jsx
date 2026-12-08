import ListingCard from "./ListingCard";
import ListingRow from "./ListingRow";

const COLUMNS = ["Listing", "Seller", "Type", "Location", "Price", "Available"];

/** A table on wide screens and cards below them. */
export default function ListingsTable({ listings }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-border/60 bg-white shadow-sm xl:block">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-surface/60">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} scope="col" className="px-4 py-3 text-left font-medium text-foreground">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {listings.map((listing) => (
              <ListingRow key={listing.id} listing={listing} />
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 xl:hidden">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </ul>
    </>
  );
}
