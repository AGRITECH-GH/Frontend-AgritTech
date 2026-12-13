// Cart API Service
import api from "./api";

/** Fired on window after the signed-in buyer's cart changes on the server. */
export const CART_CHANGED_EVENT = "cart:changed";

export const notifyCartChanged = () => window.dispatchEvent(new CustomEvent(CART_CHANGED_EVENT));

const thenNotify = (request) =>
  request.then((response) => {
    notifyCartChanged();
    return response;
  });

const cartService = {
  /**
   * Get user's cart
   * @returns {Promise} { cart }
   */
  getCart: () => api.apiFetch("/api/cart", { method: "GET" }),

  /**
   * Add item to cart, on top of any quantity already there
   * @param {Object} data - { listingId, quantity }
   * @returns {Promise}
   */
  addItemToCart: (data) =>
    thenNotify(api.apiFetch("/api/cart/items", { method: "POST", body: JSON.stringify(data) })),

  /**
   * Replace the quantity of an item that is in the cart
   * @param {string} listingId
   * @param {number} quantity
   * @returns {Promise}
   */
  setCartItemQuantity: (listingId, quantity) =>
    thenNotify(
      api.apiFetch(`/api/cart/items/${listingId}`, { method: "PUT", body: JSON.stringify({ quantity }) }),
    ),

  /**
   * Remove item from cart
   * @param {string} listingId - Listing ID to remove
   * @returns {Promise}
   */
  removeItemFromCart: (listingId) =>
    thenNotify(api.apiFetch(`/api/cart/items/${listingId}`, { method: "DELETE" })),

  /**
   * Clear entire cart
   * @returns {Promise}
   */
  clearCart: () => thenNotify(api.apiFetch("/api/cart", { method: "DELETE" })),

  /**
   * Validate cart before checkout
   * @returns {Promise} { valid, issues?, total }
   */
  validateCart: () => api.apiFetch("/api/cart/validate", { method: "GET" }),
};

export default cartService;
