import { useEffect } from "react";

/**
 * Centred modal shell for confirmation dialogs. Escape calls onDismiss
 * when one is given.
 */
const ModalDialog = ({ id, title, description, onDismiss, role = "dialog", children }) => {
  useEffect(() => {
    if (!onDismiss) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onDismiss]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 px-4">
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={`${id}-heading`}
        aria-describedby={`${id}-description`}
        style={{ overscrollBehavior: "contain" }}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-border/60 bg-white p-5 shadow-xl sm:p-6"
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
