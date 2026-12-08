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

  const registerFarmer = async (farmerData) => {
    setRegisteringFarmer(true);
    try {
      const response = await agentsService.registerFarmer(farmerData);
      const newFarmer = normalizeFarmer(response, farmerData);
      setFarmers((prev) => [newFarmer, ...prev]);
      setFarmersLoadError("");
      return {
        success: true,
        message: "Farmer registered successfully.",
      };
    } catch (err) {
      logger.error("Failed to register farmer:", err);
      const friendlyMessage =
        err?.message === "Agent profile not found"
          ? "Complete your agent profile setup before registering farmers."
          : err?.message || "Unable to register farmer at the moment.";
      return {
        success: false,
        message: friendlyMessage,
      };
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
