import { useState } from "react";

/**
 * Open/closed state that also opens whenever `forceOpen` becomes true (an
 * order named in the address). The user can still close it afterwards.
 */
export function useForcedOpen(forceOpen) {
  const [open, setOpen] = useState(forceOpen);
  const [forcedBefore, setForcedBefore] = useState(forceOpen);
  if (forceOpen !== forcedBefore) {
    setForcedBefore(forceOpen);
    if (forceOpen) setOpen(true);
  }
  return [open, setOpen];
}
