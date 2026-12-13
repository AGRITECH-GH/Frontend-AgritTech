import { useEffect, useId, useRef, useState } from "react";

/**
 * A dropdown that opens from a button: closes on a click outside its
 * container (put `ref` on it) and on Escape, which returns focus to the
 * button (put `triggerRef` on it). `menuId` ties the button to the panel.
 */
export function useDropdownMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return { open, ref, triggerRef, menuId, toggle: () => setOpen((prev) => !prev), close: () => setOpen(false) };
}
