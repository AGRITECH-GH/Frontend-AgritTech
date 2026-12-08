import { useState } from "react";
import { useAuth } from "@/context/useAuth";
import BarterDialogFrame from "@/components/proposals/createBarter/BarterDialogFrame";
import ListingPicker from "@/components/proposals/createBarter/ListingPicker";
import OfferForm from "@/components/proposals/createBarter/OfferForm";
import { useBarterListings } from "@/hooks/useBarterListings";
import { useBarterOffer } from "@/hooks/useBarterOffer";
import { getListingId, getUserId } from "@/lib/barterOffer";

const STEP_COPY = {
  1: { title: "Create Barter Request", description: "Find a listing you'd like to barter for." },
  2: { title: "Specify Your Offer", description: "Select one of your listings and set your offered quantity." },
};

function CreateBarterForm({ onClose, onCreated, initialTargetListing }) {
  const { user } = useAuth();
  const listings = useBarterListings(getUserId(user));
  const form = useBarterOffer({ initialTargetListing, onClose, onCreated });
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <BarterDialogFrame {...STEP_COPY[form.step]} onClose={onClose}>
      {form.step === 1 ? (
        <ListingPicker
          listings={listings.targetListings}
          loading={listings.loading}
          searchTerm={searchTerm}
          onSearch={setSearchTerm}
          selectedListing={form.selectedListing}
          onChoose={form.chooseTarget}
          onCancel={onClose}
        />
      ) : (
        <OfferForm form={form} ownListings={listings.ownListings} onCancel={onClose} />
      )}
    </BarterDialogFrame>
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
