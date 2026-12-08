import { useEffect, useRef, useState } from "react";

const HIGHLIGHT_DURATION_MS = 2500;

/**
 * Arriving with `focusBarterId` in the route state scrolls to that proposal
 * and highlights it for a moment. Returns the id to highlight, or null.
 */
export function useProposalFocus(focusBarterId, { loading, proposals }) {
  const timeoutRef = useRef(null);
  const hasFocusedRef = useRef(false);
  const [expiredId, setExpiredId] = useState(null);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  useEffect(() => {
    if (!focusBarterId) return;
    hasFocusedRef.current = false;
  }, [focusBarterId]);

  useEffect(() => {
    if (loading || !focusBarterId || hasFocusedRef.current) return undefined;
    const card = document.querySelector(`[data-barter-id="${focusBarterId}"]`);
    if (!card) return undefined;

    hasFocusedRef.current = true;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setExpiredId(focusBarterId), HIGHLIGHT_DURATION_MS);
    return () => clearTimeout(timeoutRef.current);
  }, [loading, focusBarterId, proposals]);

  return focusBarterId && focusBarterId !== expiredId ? focusBarterId : null;
}
