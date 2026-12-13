import { offerFieldId } from "@/hooks/useBarterOffer";
import { describeListingStock, getListingStock, getListingTitle } from "@/lib/barterOffer";
import MessageField from "./MessageField";
import OfferedListingField from "./OfferedListingField";
import LoadError from "./LoadError";
import QuantityField from "./QuantityField";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "./fieldStyles";

const describeTargetStock = (listing) =>
  getListingStock(listing) > 0
    ? `They have ${describeListingStock(listing)}.`
    : "How much of it you'd like in return.";

const describeOwnStock = (listing) =>
  listing
    ? `You have ${describeListingStock(listing)} of ${getListingTitle(listing)}.`
    : "Choose a listing first to see how much you have.";

/** Step 2: what the farmer offers for the chosen listing. */
export default function OfferForm({ form, listings, onCancel }) {
  const { selectedListing, offer, offeredListing, setField, errors, submitting, submitError } = form;
  const nothingToOffer = !listings.ownLoading && listings.ownListings.length === 0;

  return (
    <form onSubmit={form.handleSubmit} noValidate className="mt-4 space-y-4">
      {selectedListing && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <p className="text-xs font-medium text-muted">You want to exchange for:</p>
          <p className="text-sm font-semibold text-foreground mt-1">{getListingTitle(selectedListing)}</p>
        </div>
      )}

      <QuantityField
        id={offerFieldId("requestedQuantity")}
        label="How much you want"
        hint={describeTargetStock(selectedListing)}
        listing={selectedListing}
        value={offer.requestedQuantity}
        error={errors.requestedQuantity}
        onChange={(value) => setField("requestedQuantity", value)}
      />

      {listings.error ? (
        <LoadError message={listings.error} onRetry={listings.retry} />
      ) : (
        <OfferedListingField
          id={offerFieldId("offeredListingId")}
          listings={listings.ownListings}
          loading={listings.ownLoading}
          value={offer.offeredListingId}
          error={errors.offeredListingId}
          onChange={(value) => setField("offeredListingId", value)}
        />
      )}
      <QuantityField
        id={offerFieldId("offeredQuantity")}
        label="Offered quantity"
        hint={describeOwnStock(offeredListing)}
        listing={offeredListing}
        value={offer.offeredQuantity}
        error={errors.offeredQuantity}
        onChange={(value) => setField("offeredQuantity", value)}
      />
      <MessageField
        id={offerFieldId("message")}
        value={offer.message}
        error={errors.message}
        onChange={(value) => setField("message", value)}
      />

      {submitError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3 pt-4">
        <button type="button" onClick={form.goBack} disabled={submitting} className={SECONDARY_BUTTON_CLASS}>
          Back
        </button>
        <button type="button" onClick={onCancel} disabled={submitting} className={SECONDARY_BUTTON_CLASS}>
          Cancel
        </button>
        <button type="submit" disabled={submitting || nothingToOffer} className={PRIMARY_BUTTON_CLASS}>
          {submitting ? "Sending…" : "Send offer"}
        </button>
      </div>
    </form>
  );
}
