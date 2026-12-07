/** Centred modal shell shared by the cart's confirmation dialogs. */
const CartDialog = ({ id, title, description, children }) => (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 px-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-heading`}
      style={{ overscrollBehavior: "contain" }}
      className="w-full max-w-md rounded-2xl border border-border/60 bg-white p-5 shadow-xl sm:p-6"
    >
      <h3 id={`${id}-heading`} className="text-lg font-semibold text-foreground">
        {title}
      </h3>
      <p className="mt-2 text-sm text-muted">{description}</p>
      {children}
    </div>
  </div>
);

export default CartDialog;
