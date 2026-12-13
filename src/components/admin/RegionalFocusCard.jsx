import { Link } from "react-router-dom";

/**
 * The place with the most listings, over its listing photo (or plain green),
 * with a link to that place's listings.
 *
 * @param {{ badge: string, region: string, title: string, description: string, imageUrl: string | null }} props
 */
const RegionalFocusCard = ({ badge, region, title, description, imageUrl }) => (
  <div
    className="relative flex flex-col justify-end overflow-hidden rounded-2xl shadow-sm"
    style={{ minHeight: 280 }}
  >
    {imageUrl ? (
      <img
        src={imageUrl}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
    ) : (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-primary to-green-900"
      />
    )}

    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />

    <div className="relative p-6">
      <span className="mb-3 inline-block rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">
        {badge}
      </span>
      <h3 className="mb-2 text-xl font-bold leading-snug text-white">
        {title}
      </h3>
      <p className="mb-4 text-sm leading-relaxed text-white/80">
        {description}
      </p>
      {region && (
        <Link
          to={`/admin/listings?location=${encodeURIComponent(region)}`}
          className="inline-block rounded-xl bg-white px-5 py-2 text-sm font-semibold text-foreground transition-opacity hover:opacity-90"
        >
          See {region} listings
        </Link>
      )}
    </div>
  </div>
);

export default RegionalFocusCard;
