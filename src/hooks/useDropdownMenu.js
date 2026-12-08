import { useEffect, useRef, useState } from "react";

/**
 * Open/closed state for a dropdown that closes on a click outside its
 * container (put `ref` on it) and, if asked, on Escape.
 */
export function useDropdownMenu({ closeOnEscape = false } = {}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    if (closeOnEscape) document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, closeOnEscape]);

  return { open, ref, toggle: () => setOpen((prev) => !prev), close: () => setOpen(false) };
}
