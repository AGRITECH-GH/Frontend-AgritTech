import { Link } from "react-router-dom";
import { Eye, Loader2, MapPin, MessageCircle } from "lucide-react";

const SellerAvatar = ({ seller }) =>
  seller?.profilePhotoUrl ? (
    <img
      src={seller.profilePhotoUrl}
      alt={seller.fullName}
      width={56}
      height={56}
      className="h-14 w-14 rounded-full object-cover"
    />
  ) : (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-xl font-bold text-white">
      {(seller?.fullName?.[0] || "S").toUpperCase()}
    </div>
  );

/**
 * Who is selling, with contact and profile links. The seller's email is not
 * shown: buyers reach sellers through messages. Sellers viewing their own
 * listing get no Contact button.
 */
const SellerCard = ({ listing, isContacting, onContact, isOwner }) => {
  const seller = listing?.seller;

  return (
    <div className="mt-8 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-4 text-lg font-bold text-foreground">
        Seller Information
      </h2>

      <div className="flex items-center gap-4">
        <SellerAvatar seller={seller} />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-foreground">
            {seller?.fullName || "Seller"}
          </p>
          {(listing?.location || listing?.region) && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              {listing.location || listing.region}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        {!isOwner && (
        <button
          type="button"
          onClick={onContact}
          disabled={isContacting}
          className="flex h-10 w-full sm:flex-1 items-center justify-center rounded-lg border border-primary font-semibold text-primary transition hover:bg-[#f5f6f1] disabled:opacity-60"
        >
          {isContacting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <MessageCircle className="mr-2 h-4 w-4" />
          )}
          Contact Seller
        </button>
        )}
        {seller?.id && (
          <Link
            to={`/profile/${seller.id}`}
            className="flex h-10 w-full sm:flex-1 items-center justify-center rounded-lg bg-green-600 font-semibold text-white transition hover:bg-green-700"
          >
            <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
            View Profile
          </Link>
        )}
      </div>
    </div>
  );
};

export default SellerCard;
