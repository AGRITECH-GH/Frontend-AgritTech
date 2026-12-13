import { useAuth } from "@/context/useAuth";
import ModalDialog from "@/components/ui/ModalDialog";
import ListingPicker from "@/components/proposals/createBarter/ListingPicker";
import OfferForm from "@/components/proposals/createBarter/OfferForm";
import { useBarterListings } from "@/hooks/useBarterListings";
import { useBarterOffer } from "@/hooks/useBarterOffer";
import { getListingId, getUserId } from "@/lib/barterOffer";

const STEP_COPY = {
  1: { title: "Choose what you'd like", description: "Find a listing from another farmer to barter for." },
  2: { title: "Make your offer", description: "Choose one of your listings and how much of it to offer." },
};

function CreateBarterForm({ onClose, onCreated, initialTargetListing }) {
  const { user } = useAuth();
  const listings = useBarterListings(getUserId(user));
  const form = useBarterOffer({ initialTargetListing, ownListings: listings.ownListings, onClose, onCreated });

  return (
    <ModalDialog id="create-barter" {...STEP_COPY[form.step]} onDismiss={form.submitting ? undefined : onClose}>
      {form.step === 1 ? (
        <ListingPicker
          listings={listings}
          selectedListing={form.selectedListing}
          onChoose={form.chooseTarget}
          onCancel={onClose}
        />
      ) : (
        <OfferForm form={form} listings={listings} onCancel={onClose} />
      )}
    </ModalDialog>
  );
}

/**
 * Asks another farmer for one of their listings in exchange for one of
 * yours. Each opening starts afresh; opened for a listing, it skips
 * straight to the offer.
 */
const CreateBarterModal = ({ isOpen, initialTargetListing = null, ...props }) => {
  if (!isOpen) return null;
  return (
    <CreateBarterForm
      key={getListingId(initialTargetListing) ?? "new"}
      initialTargetListing={initialTargetListing}
      {...props}
    />
  );
};

export default CreateBarterModal;
