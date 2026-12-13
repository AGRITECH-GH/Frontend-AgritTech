import { useEffect, useState, useSyncExternalStore } from "react";
import { cartService, getGuestCartCount } from "@/lib";
import { CART_CHANGED_EVENT } from "@/lib/cartService";
import { logger } from "@/lib/logger";
import { countCartItems } from "@/lib/navbarUser";

const subscribeToGuestCart = (onChange) => {
  window.addEventListener("guest-cart:changed", onChange);
  return () => window.removeEventListener("guest-cart:changed", onChange);
};

/**
 * How many lines are in the cart: the stored guest cart, or the buyer's,
 * read again whenever it changes on the server.
 */
export function useCartCount(user) {
  const guestCount = useSyncExternalStore(subscribeToGuestCart, getGuestCartCount);
  const [serverCount, setServerCount] = useState(0);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!user) return undefined;
    const reload = () => setVersion((n) => n + 1);
    window.addEventListener(CART_CHANGED_EVENT, reload);
    return () => window.removeEventListener(CART_CHANGED_EVENT, reload);
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    cartService
      .getCart()
      .then((response) => {
        if (!cancelled) setServerCount(countCartItems(response));
      })
      .catch((err) => {
        logger.warn("Could not load cart count:", err);
        if (!cancelled) setServerCount(0);
      });
    return () => {
      cancelled = true;
    };
  }, [user, version]);

  return user ? serverCount : guestCount;
}
