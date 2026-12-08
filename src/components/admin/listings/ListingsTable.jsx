import ListingRow from "./ListingRow";

const COLUMNS = ["Image", "Title", "Listed By", "Category", "Type", "Location", "Price", "Available"];

export default function ListingsTable({ listings }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/60 bg-white shadow-sm">
      <table className="w-full min-w-[1040px] text-sm">
        <thead className="border-b border-border bg-surface/60">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} className="px-4 py-3 text-left font-medium text-foreground">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {listings.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length} className="px-4 py-10 text-center text-muted">
                No listings found.
              </td>
            </tr>
          ) : (
            listings.map((listing) => <ListingRow key={listing.id} listing={listing} />)
          )}
        </tbody>
      </table>
    </div>
  );
}
