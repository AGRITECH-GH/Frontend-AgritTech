import { DollarSign, Gift, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Add to cart, propose barter, and make an offer when the price is negotiable. */
const PurchaseActions = ({ isAddingToCart, onAddToCart, onProposeBarter, canMakeOffer, onMakeOffer }) => (
  <div className="space-y-3">
    <Button
      type="button"
      onClick={onAddToCart}
      disabled={isAddingToCart}
      className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg flex items-center justify-center"
    >
      <ShoppingCart className="mr-2 h-4 w-4" />
      {isAddingToCart ? "Adding to Cart..." : "Add to Cart"}
    </Button>

    <button
      type="button"
      onClick={onProposeBarter}
      className="w-full h-12 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-[#f5f6f1] transition flex items-center justify-center"
    >
      <Gift className="mr-2 h-4 w-4" />
      Propose Barter Exchange
    </button>

    {canMakeOffer && (
      <button
        type="button"
        onClick={onMakeOffer}
        className="w-full h-12 border-2 border-amber-500 text-amber-700 font-semibold rounded-lg hover:bg-amber-50 transition flex items-center justify-center"
      >
        <DollarSign className="mr-2 h-4 w-4" />
        Make an Offer
      </button>
    )}
  </div>
);

export default PurchaseActions;
