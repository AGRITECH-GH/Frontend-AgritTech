import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { addGuestCartItem, cartService } from "@/lib";
import * as chatService from "@/lib/chatService";
import { useToast } from "@/context/useToast";
import { logger } from "@/lib/logger";

/**
 * Quantity, add-to-cart (guest or signed in) and contacting the seller for
 * one listing, with the error message the page shows under the buttons.
 */
export const useListingPurchase = ({ id, listing, user, navigate }) => {
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isContacting, setIsContacting] = useState(false);
  const [message, setMessage] = useState(null);

  const increase = () => setQuantity(Number(quantity) + 1);
  const decrease = () => setQuantity(Math.max(1, Number(quantity) - 1));

  const addToCart = async () => {
    if (!id) return;
    const qty = parseFloat(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setMessage({ type: "error", text: "Please enter a valid quantity greater than 0." });
      return;
    }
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
      navigate("/login");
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
    setQuantity,
    increase,
    decrease,
    isAddingToCart,
    addToCart,
    isContacting,
    contactSeller,
    message,
  };
};
