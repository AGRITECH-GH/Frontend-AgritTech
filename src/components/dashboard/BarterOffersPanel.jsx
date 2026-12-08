import { ArrowLeftRight } from "lucide-react";
import BarterOfferCard from "./BarterOfferCard";
import PanelHeader from "./PanelHeader";

/** Barter offers waiting for the farmer's reply. */
const BarterOffersPanel = ({ offers, updating, errors, onView, onReject }) => (
  <section aria-labelledby="barter-offers-title" className="flex flex-col rounded-2xl bg-white p-5 shadow-sm">
    <PanelHeader
      id="barter-offers-title"
      title="Barter offers"
      Icon={ArrowLeftRight}
      badge={
        offers.length > 0 && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">{offers.length} waiting</span>
        )
      }
      linkTo="/farmer/proposals"
      linkLabel="See all"
    />

    {offers.length === 0 ? (
      <p className="py-4 text-center text-sm text-muted">No offers are waiting for your reply.</p>
    ) : (
      <ul className="flex flex-col gap-3">
        {offers.map((offer) => (
          <BarterOfferCard
            key={offer.id}
            offer={offer}
            updating={updating === offer.id}
            error={errors[offer.id]}
            onView={onView}
            onReject={onReject}
          />
        ))}
      </ul>
    )}
  </section>
);

export default BarterOffersPanel;
