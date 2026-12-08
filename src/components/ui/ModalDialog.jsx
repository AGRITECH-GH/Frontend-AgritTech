import { useEffect, useRef } from "react";

const SIZES = {
  md: "max-w-md",
  lg: "max-w-3xl",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Centred modal shell. Escape calls onDismiss when one is given. Focus moves
 * into the dialog when it opens, stays inside it while open, and goes back
 * to where it was when it closes.
 */
const ModalDialog = ({ id, title, description, onDismiss, role = "dialog", size = "md", children }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!onDismiss) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onDismiss]);

  useEffect(() => {
    const previous = document.activeElement;
    const dialog = dialogRef.current;
    if (dialog && !dialog.contains(document.activeElement)) dialog.focus();
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  const keepFocusInside = (event) => {
    if (event.key !== "Tab") return;
    const focusable = [...dialogRef.current.querySelectorAll(FOCUSABLE)];
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 px-4">
      <div
        ref={dialogRef}
        role={role}
        aria-modal="true"
        aria-labelledby={`${id}-heading`}
        aria-describedby={`${id}-description`}
        tabIndex={-1}
        onKeyDown={keepFocusInside}
        style={{ overscrollBehavior: "contain" }}
        className={`max-h-[calc(100dvh-2rem)] w-full ${SIZES[size] || SIZES.md} overflow-y-auto rounded-2xl border border-border/60 bg-white p-5 shadow-xl focus:outline-none sm:p-6`}
      >
        <h3 id={`${id}-heading`} className="text-lg font-semibold text-foreground">
          {title}
        </h3>
        <p id={`${id}-description`} className="mt-2 text-sm text-muted">
          {description}
        </p>
        {children}
      </div>
    </div>
  );
};

export default ModalDialog;
