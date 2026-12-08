import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getFarmerPresetFilter } from "@/lib/orderList";

/**
 * The status the orders list is filtered by. A farmer's ?status= link (from
 * the dashboard) presets it, and a farmer's choice is kept in the address.
 */
export function useOrderStatusFilter(role) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState("");

  // Clicks can still change the filter after a preset.
  const presetStatus = searchParams.get("status");
  const presetKey = `${role}:${presetStatus ?? ""}`;
  const [appliedPresetKey, setAppliedPresetKey] = useState(null);
  if (presetKey !== appliedPresetKey) {
    setAppliedPresetKey(presetKey);
    const presetFilter = getFarmerPresetFilter(role, presetStatus);
    if (presetFilter !== null) setStatusFilter(presetFilter);
  }

  const chooseStatus = (status) => {
    setStatusFilter(status);
    if (role !== "FARMER") return;
    const next = new URLSearchParams(searchParams);
    if (status) {
      next.set("status", status);
    } else {
      next.delete("status");
    }
    setSearchParams(next, { replace: true });
  };

  return { statusFilter, chooseStatus };
}
