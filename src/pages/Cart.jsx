import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";
import Footer from "@/components/Footer";
import CartSkeleton from "@/components/ui/CartSkeleton";
import CartHeader from "@/components/cart/CartHeader";
import CartAlert from "@/components/cart/CartAlert";
import CartItemList from "@/components/cart/CartItemList";
import EmptyCart from "@/components/cart/EmptyCart";
import PriceDetails from "@/components/cart/PriceDetails";
import { CheckoutAuthDialog, ClearCartDialog } from "@/components/cart/CartDialogs";
import { useCart } from "@/hooks/useCart";
import { useCartSelection } from "@/hooks/useCartSelection";
import { useAuth } from "@/context/useAuth";
import { useToast } from "@/context/useToast";
import { getCartItemId, calculateSubtotal } from "@/lib/cartPricing";
import { logger } from "@/lib/logger";

const CartPageLayout = ({ children }) => (
  <div className="min-h-screen bg-[#f5f6f1] text-foreground">
    <MarketplaceNavbar />
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      <CartHeader />
      {children}
    </main>
    <Footer />
  </div>
);

export default function Cart() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const { cart, validationResult, loading, error, setItemQuantity, removeItem, validateCart, clearCart } =
    useCart();
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [showClearCartDialog, setShowClearCartDialog] = useState(false);

  const items = useMemo(() => cart?.items || [], [cart]);
  const selection = useCartSelection(items);

  const subtotal = calculateSubtotal(selection.selectedItems);
  const validatedTotal = Number(validationResult?.total);
  const total = Number.isFinite(validatedTotal) ? validatedTotal : subtotal;
  const validationIssues = Array.isArray(validationResult?.issues) ? validationResult.issues : [];

  const handleValidateCart = async () => {
    setIsValidating(true);
    setValidationError("");
    try {
      const result = await validateCart();
      if (!result?.valid) {
        setValidationError(result?.issues?.join(", ") || "Cart validation failed");
      }
    } catch (err) {
      setValidationError(err?.message || "Failed to validate cart");
    } finally {
      setIsValidating(false);
    }
  };

  const handleQuantityChange = async (item, nextQuantity) => {
    const listingId = getCartItemId(item);
    if (!listingId || updatingItemId === listingId) return;

    setUpdatingItemId(listingId);
    try {
      if (nextQuantity <= 0) {
        await removeItem(listingId);
        return;
      }
      await setItemQuantity(listingId, nextQuantity);
    } catch (err) {
      logger.error("Failed to update quantity:", err);
      toast.error(err?.message || "Failed to update quantity. Please try again.");
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleRemoveItem = async (listingId) => {
    try {
      await removeItem(listingId);
    } catch (err) {
      logger.error("Failed to remove item:", err);
      toast.error(err?.message || "Failed to remove item. Please try again.");
    }
  };

  const confirmClearCart = async () => {
    setShowClearCartDialog(false);
    try {
      await clearCart();
    } catch (err) {
      logger.error("Failed to clear cart:", err);
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return;
    }
    navigate("/checkout");
  };

  if (loading) {
    return (
      <CartPageLayout>
        <CartSkeleton />
      </CartPageLayout>
    );
  }

  return (
    <CartPageLayout>
      {error && <CartAlert>{error}</CartAlert>}
      {validationError && <CartAlert>{validationError}</CartAlert>}

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <section>
          {items.length === 0 ? (
            <EmptyCart onContinueShopping={() => navigate("/marketplace")} />
          ) : (
            <CartItemList
              items={items}
              selection={selection}
              updatingItemId={updatingItemId}
              onChangeQuantity={handleQuantityChange}
              onRemove={handleRemoveItem}
              onClearCart={() => setShowClearCartDialog(true)}
            />
          )}
        </section>

        <PriceDetails
          selectedCount={selection.selectedItems.length}
          uncheckedCount={items.length - selection.selectedItems.length}
          subtotal={subtotal}
          total={total}
          issues={validationIssues}
          isValidated={Boolean(validationResult?.valid)}
          isValidating={isValidating}
          onValidate={handleValidateCart}
          onCheckout={handleCheckout}
        />
      </div>

      {showAuthDialog && (
        <CheckoutAuthDialog onNavigate={navigate} onDismiss={() => setShowAuthDialog(false)} />
      )}
      {showClearCartDialog && (
        <ClearCartDialog
          onConfirm={confirmClearCart}
          onCancel={() => setShowClearCartDialog(false)}
        />
      )}
    </CartPageLayout>
  );
}
