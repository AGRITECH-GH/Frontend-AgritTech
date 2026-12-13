import { useEffect, useState } from "react";
import { listingsService } from "@/lib";
import {
  SEARCH_DELAY_MS,
  describeListingsLoadError,
  pickOfferableListings,
  pickTargetListings,
} from "@/lib/barterOffer";

const listingsOf = (response) => (Array.isArray(response?.listings) ? response.listings : []);

/**
 * Other farmers' listings to ask for, searched on the server as the farmer
 * types, and the farmer's own active listings to offer.
 */
export function useBarterListings(userId) {
  const [searchTerm, setSearchTermValue] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [targetListings, setTargetListings] = useState([]);
  const [targetsLoading, setTargetsLoading] = useState(true);
  const [ownListings, setOwnListings] = useState([]);
  const [ownLoading, setOwnLoading] = useState(true);
  const [targetsError, setTargetsError] = useState("");
  const [ownError, setOwnError] = useState("");

  useEffect(() => {
    let cancelled = false;
    listingsService
      .getListings({ limit: 100, ownerId: userId, mine: true, status: "ACTIVE" })
      .then((response) => {
        if (cancelled) return;
        setOwnListings(pickOfferableListings(listingsOf(response), userId));
        setOwnError("");
      })
      .catch((err) => {
        if (!cancelled) setOwnError(describeListingsLoadError(err));
      })
      .finally(() => {
        if (!cancelled) setOwnLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const query = searchTerm.trim();

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(
      () => {
        listingsService
          .getListings({ limit: 100, ...(query ? { search: query } : {}) })
          .then((response) => {
            if (cancelled) return;
            setTargetListings(pickTargetListings(listingsOf(response), userId));
            setTargetsError("");
          })
          .catch((err) => {
            if (!cancelled) setTargetsError(describeListingsLoadError(err));
          })
          .finally(() => {
            if (!cancelled) setTargetsLoading(false);
          });
      },
      query ? SEARCH_DELAY_MS : 0,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, userId, attempt]);

  const setSearchTerm = (value) => {
    setSearchTermValue(value);
    if (value.trim() !== query) setTargetsLoading(true);
  };

  const retry = () => {
    setTargetsError("");
    setOwnError("");
    setTargetsLoading(true);
    setOwnLoading(true);
    setAttempt((n) => n + 1);
  };

  return {
    searchTerm,
    setSearchTerm,
    targetListings,
    targetsLoading,
    ownListings,
    ownLoading,
    error: targetsError || ownError,
    retry,
  };
}
