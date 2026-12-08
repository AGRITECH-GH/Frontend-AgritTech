import { Button } from "@/components/ui/button";
import ModalDialog from "@/components/ui/ModalDialog";

const CHECKOUT_REDIRECT = "%2Fcheckout";

export const CheckoutAuthDialog = ({ onNavigate, onDismiss }) => (
  <ModalDialog
    id="auth-modal"
    onDismiss={onDismiss}
    title="Continue to checkout"
    description="Please log in or create an account to complete your order."
  >
    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Button
        type="button"
        onClick={() => onNavigate(`/login?redirect=${CHECKOUT_REDIRECT}`)}
        className="w-full"
      >
        Log In
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => onNavigate(`/signup?redirect=${CHECKOUT_REDIRECT}`)}
        className="w-full"
      >
        Create Account
      </Button>
    </div>
    <button
      type="button"
      className="mt-4 w-full text-sm font-medium text-muted transition-colors hover:text-foreground"
      onClick={onDismiss}
    >
      Not now
    </button>
  </ModalDialog>
);

export const ClearCartDialog = ({ onConfirm, onCancel }) => (
  <ModalDialog
    id="clear-cart-modal"
    role="alertdialog"
    onDismiss={onCancel}
    title="Clear your cart?"
    description="This will remove all items from your cart."
  >
    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Button type="button" variant="outline" onClick={onCancel} className="w-full">
        Cancel
      </Button>
      <Button
        type="button"
        onClick={onConfirm}
        className="w-full bg-red-600 hover:bg-red-700"
      >
        Yes, Clear Cart
      </Button>
    </div>
  </ModalDialog>
);
