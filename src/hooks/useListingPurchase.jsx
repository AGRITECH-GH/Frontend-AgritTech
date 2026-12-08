import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { addGuestCartItem, cartService } from "@/lib";
import * as chatService from "@/lib/chatService";
import { useToast } from "@/context/useToast";
import { logger } from "@/lib/logger";
import { getLoginPath } from "@/lib/authRedirect";
import { describeQuantityProblem, getQuantityLimits } from "@/lib/listingDetails";

/**
 * Quantity (kept between the minimum order and the stock), add-to-cart
 * (guest or signed in) and contacting the seller for one listing, with the
 * error message the page shows under the buttons.
 */
export const useListingPurchase = ({ id, listing, user, navigate }) => {
  const toast = useToast();
  // null until the buyer picks one: the listing's minimum order is the start.
  const [chosenQuantity, setChosenQuantity] = useState(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isContacting, setIsContacting] = useState(false);
  const [message, setMessage] = useState(null);

  const limits = getQuantityLimits(listing);
  const quantity = chosenQuantity ?? limits.min;
  const current = Number(quantity) || limits.min;

  const increase = () => setChosenQuantity(Math.min(limits.max, current + 1));
  const decrease = () => setChosenQuantity(Math.max(limits.min, current - 1));

  const addToCart = async () => {
    if (!id) return;
    const problem = describeQuantityProblem(quantity, limits, listing?.unit);
    if (problem) {
      setMessage({ type: "error", text: problem });
      return;
    }
    const qty = parseFloat(quantity);
    setIsAddingToCart(true);
    setMessage(null);
    try {
      if (!user) {
        addGuestCartItem(id, qty, listing);
      } else {
        await cartService.addItemToCart({ listingId: id, quantity: qty });
      }
      toast.success("Added to cart!", {
        message: "Item added successfully.",
        action: {
          label: "View Cart",
          href: "/cart",
          icon: <ShoppingCart className="h-3.5 w-3.5" />,
        },
      });
    } catch (err) {
      logger.error("Failed to add item to cart:", err);
      setMessage({ type: "error", text: err.message || "Failed to add item to cart." });
    } finally {
      setIsAddingToCart(false);
    }
  };

  const contactSeller = async () => {
    if (!user) {
      navigate(getLoginPath(`/marketplace/${id}`));
      return;
    }
    if (!listing?.seller?.id) return;
    setIsContacting(true);
    try {
      const conversation = await chatService.getOrCreateConversation(listing.seller.id, id);
      navigate(`/messages/${conversation.id}`);
    } catch {
      setMessage({ type: "error", text: "Could not open conversation. Please try again." });
    } finally {
      setIsContacting(false);
    }
  };

  return {
    quantity,
    limits,
    setQuantity: setChosenQuantity,
    increase,
    decrease,
    isAddingToCart,
    addToCart,
    isContacting,
    contactSeller,
    message,
  };
};
