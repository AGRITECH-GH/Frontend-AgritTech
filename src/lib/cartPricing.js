// Accessors and price maths for cart items, shared by the cart page and
// useCart. An item may carry its listing nested or be the listing itself.

export const getCartItemListing = (item) => item?.listing || item || {};

export const getCartItemId = (item) => {
  const listing = getCartItemListing(item);
  return String(
    item?.listingId || listing?._id || listing?.id || item?._id || "",
  ).trim();
};

export const getCartItemPrice = (item) => {
  const listing = getCartItemListing(item);
  const raw = Number(
    listing?.pricePerUnit ?? listing?.price ?? item?.price ?? 0,
  );
  return Number.isFinite(raw) ? raw : 0;
};

export const getCartItemQuantity = (item) => Number(item?.quantity || 1);

export const getCartItemTotal = (item) =>
  getCartItemPrice(item) * getCartItemQuantity(item);

export const calculateSubtotal = (items) =>
  items.reduce((sum, item) => sum + getCartItemTotal(item), 0);

/** "GH₵1,250.00". */
export const formatCartCurrency = (amount) =>
  `GH₵${Number(amount || 0).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
