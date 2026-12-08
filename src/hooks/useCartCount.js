import { useEffect, useState, useSyncExternalStore } from "react";
import { cartService, getGuestCartCount } from "@/lib";
import { logger } from "@/lib/logger";
import { countCartItems } from "@/lib/navbarUser";

const subscribeToGuestCart = (onChange) => {
  window.addEventListener("guest-cart:changed", onChange);
  return () => window.removeEventListener("guest-cart:changed", onChange);
};

/** How many lines are in the cart: the stored guest cart, or the buyer's. */
export function useCartCount(user) {
  const guestCount = useSyncExternalStore(subscribeToGuestCart, getGuestCartCount);
  const [serverCount, setServerCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    cartService
      .getCart()
      .then((response) => setServerCount(countCartItems(response)))
      .catch((err) => {
        logger.warn("Could not load cart count:", err);
        setServerCount(0);
      });
  }, [user]);

  return user ? serverCount : guestCount;
}
