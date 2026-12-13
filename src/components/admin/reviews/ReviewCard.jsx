const Detail = ({ term, children }) => (
  <div>
    <dt className="text-xs text-muted">{term}</dt>
    <dd className="text-sm text-foreground">{children}</dd>
  </div>
);

const Photos = ({ urls, title }) =>
  urls.length === 0 ? (
    <p className="rounded-lg bg-surface px-3 py-6 text-center text-sm text-muted">No photos</p>
  ) : (
    <ul className="flex flex-wrap gap-2">
      {urls.map((url, index) => (
        <li key={url}>
          <a href={url} target="_blank" rel="noreferrer">
            <img
              src={url}
              alt={`${title}, photo ${index + 1}`}
              className="h-24 w-24 rounded-lg border border-border/60 object-cover"
            />
          </a>
        </li>
      ))}
    </ul>
  );

/** One listing waiting to go live, with everything buyers would see. */
export default function ReviewCard({ listing, deciding, error, onApprove, onSendBack }) {
  const headingId = `review-${listing.id}`;

  return (
    <article aria-labelledby={headingId} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 id={headingId} className="break-words text-lg font-semibold text-foreground">
            {listing.title}
          </h2>
          <p className="text-sm text-muted">
            {listing.listedBy.name}
            {listing.listedBy.email && ` (${listing.listedBy.email})`}
          </p>
        </div>
        <p className="text-xs text-muted">Waiting since {listing.waitingSince}</p>
      </div>

      <p className="my-4 whitespace-pre-line break-words text-sm text-foreground/90">
        {listing.description || "No description"}
      </p>
      <Photos urls={listing.photos} title={listing.title} />

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Detail term="Category">{listing.category}</Detail>
        <Detail term="Price">{listing.price}</Detail>
        <Detail term="Available">{listing.available}</Detail>
        <Detail term="Location">{listing.location}</Detail>
      </dl>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onApprove(listing)}
          disabled={deciding}
          aria-label={`Approve ${listing.title}`}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {deciding ? "Saving…" : "Approve"}
        </button>
        <button
          type="button"
          onClick={() => onSendBack(listing)}
          disabled={deciding}
          aria-label={`Send back ${listing.title}`}
          className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          Send back
        </button>
      </div>
    </article>
  );
}
