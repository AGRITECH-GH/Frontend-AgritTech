import MessageField from "./MessageField";
import OfferedListingField from "./OfferedListingField";
import OfferPhotosField from "./OfferPhotosField";
import QuantityField from "./QuantityField";
import { SECONDARY_BUTTON_CLASS } from "./fieldStyles";

/** Step 2: what the farmer offers for the chosen listing. */
export default function OfferForm({ form, ownListings, onCancel }) {
  const { selectedListing, offer, setField, errors, submitting, submitError, photos, choosePhotos } = form;

  return (
    <form onSubmit={form.handleSubmit} className="space-y-4">
      {selectedListing && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <p className="text-xs font-medium text-muted">You want to exchange for:</p>
          <p className="text-sm font-semibold text-foreground mt-1">{selectedListing.title}</p>
        </div>
      )}

      <OfferedListingField
        listings={ownListings}
        value={offer.offeredListingId}
        error={errors.offeredListingId}
        onChange={(value) => setField("offeredListingId", value)}
      />
      <QuantityField
        value={offer.offeredQuantity}
        error={errors.offeredQuantity}
        onChange={(value) => setField("offeredQuantity", value)}
      />
      <MessageField value={offer.message} onChange={(value) => setField("message", value)} />
      <OfferPhotosField photos={photos} onChoose={choosePhotos} />

      {submitError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{submitError}</div>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={form.goBack} disabled={submitting} className={`${SECONDARY_BUTTON_CLASS} disabled:opacity-70`}>
          Back
        </button>
        <button type="button" onClick={onCancel} disabled={submitting} className={`${SECONDARY_BUTTON_CLASS} disabled:opacity-70`}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70"
        >
          {submitting ? "Creating..." : "Send Barter Request"}
        </button>
      </div>
    </form>
  );
}
