import { ArrowLeftRight } from "lucide-react";
import BarterOfferCard from "./BarterOfferCard";

/**
 * BarterOffersPanel – shows incoming barter offers with Review / Decline actions.
 *
 * @param {{ offers: Array, newCount: number, onReview: (offer) => void, onDecline: (id) => void, processingOfferId?: string|null }} props
 */
const BarterOffersPanel = ({ offers, newCount, onReview, onDecline, processingOfferId = null }) => {
  const list = Array.isArray(offers) ? offers : [];

  return (
    <div className="flex flex-col rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="h-4 w-4 text-primary" />
          <h2 className="text-base font-bold text-foreground">Barter Offers</h2>
        </div>
        {newCount > 0 && (
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-white">{newCount} NEW</span>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {list.map((offer, index) => (
          <BarterOfferCard
            key={offer?.id ?? index}
            offer={offer}
            processing={processingOfferId === offer?.id}
            onReview={onReview}
            onDecline={onDecline}
          />
        ))}

        {list.length === 0 && <p className="text-center text-sm text-muted py-4">No pending offers.</p>}
      </div>
    </div>
  );
};

export default BarterOffersPanel;
