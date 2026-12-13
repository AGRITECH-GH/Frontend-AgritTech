import { useEffect, useState, useMemo } from "react";
import { agentsService } from "@/lib";
import { logger } from "@/lib/logger";
import {
  triggerCsvDownload,
  normalizeFarmer,
  normalizeFarmersList,
} from "@/lib/dashboardUtils";

const UNAVAILABLE_VALUE = "—";
const UNAVAILABLE_NOTE = "Not available yet";

const buildStats = (farmerCount) => [
  {
    id: "commission",
    label: "Total Earned Commission",
    value: UNAVAILABLE_VALUE,
    icon: "dollar",
    trend: UNAVAILABLE_NOTE,
  },
  {
    id: "farmers",
    label: "Registered Farmers",
    value: String(farmerCount),
    icon: "users",
  },
  {
    id: "payouts",
    label: "Pending Payouts",
    value: UNAVAILABLE_VALUE,
    icon: "clock",
    trend: UNAVAILABLE_NOTE,
  },
];


// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAgentDashboard() {
  const [farmers, setFarmers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [registeringFarmer, setRegisteringFarmer] = useState(false);
  const [loadingFarmers, setLoadingFarmers] = useState(true);
  const [farmersLoadError, setFarmersLoadError] = useState("");



  useEffect(() => {
    let cancelled = false;

    const loadFarmers = async () => {
      setLoadingFarmers(true);
      setFarmersLoadError("");

      try {
        const response = await agentsService.getMyFarmers();
        if (cancelled) return;

        setFarmers(normalizeFarmersList(response));
      } catch (err) {
        if (cancelled) return;
        setFarmersLoadError(
          err?.message || "Unable to load your farmers right now.",
        );
      } finally {
        if (!cancelled) {
          setLoadingFarmers(false);
        }
      }
    };

    loadFarmers();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredFarmers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return farmers;
    return farmers.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.location.toLowerCase().includes(q) ||
        f.status.toLowerCase().includes(q),
    );
  }, [farmers, searchQuery]);

  /**
   * Registers a farmer from the form's data. On success the farmer joins
   * the list; on failure the server's status and message come back so the
   * form can say what to change.
   */
  const registerFarmer = async (farmerData) => {
    setRegisteringFarmer(true);
    try {
      const response = await agentsService.registerFarmer(farmerData);
      const fallback = { fullName: farmerData.get("fullName"), region: farmerData.get("region") };
      const newFarmer = normalizeFarmer(response, fallback);
      setFarmers((prev) => [newFarmer, ...prev]);
      setFarmersLoadError("");
      return { success: true, name: newFarmer.name };
    } catch (err) {
      logger.error("Failed to register farmer:", err);
      return { success: false, status: err?.status, message: err?.message || "" };
    } finally {
      setRegisteringFarmer(false);
    }
  };

  const onExportData = () => {
    const rows = filteredFarmers.map((farmer) => [
      farmer.name,
      farmer.location,
      farmer.status,
      farmer.registeredDate,
      farmer.lastActivity,
      farmer.totalCommission,
    ]);

    triggerCsvDownload(
      "agent_farmers_export.csv",
      [
        "Farmer Name",
        "Location",
        "Status",
        "Registered Date",
        "Last Activity",
        "Total Commission",
      ],
      rows,
    );
  };

  const onFarmerAction = (farmerId, action) => {
    const selectedFarmer = farmers.find(
      (farmer) => String(farmer.id) === String(farmerId),
    );

    if (!selectedFarmer) {
      return {
        success: false,
        message: "Farmer not found.",
      };
    }

    if (action === "remove") {
      setFarmers((prev) =>
        prev.filter((farmer) => String(farmer.id) !== String(farmerId)),
      );
      return {
        success: true,
        message: "Farmer removed from your current view.",
      };
    }

    setSearchQuery(selectedFarmer.name);
    return {
      success: true,
      message: `Focused on ${selectedFarmer.name}.`,
    };
  };

  const stats = useMemo(() => buildStats(farmers.length), [farmers.length]);

  return {
    stats,
    farmers: filteredFarmers,
    searchQuery,
    setSearchQuery,
    registerFarmer,
    registeringFarmer,
    loadingFarmers,
    farmersLoadError,
    onExportData,
    onFarmerAction,
  };
}
