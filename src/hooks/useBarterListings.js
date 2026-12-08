import { useEffect, useState } from "react";
import { listingsService } from "@/lib";
import { splitBarterListings } from "@/lib/barterOffer";
import { logger } from "@/lib/logger";

const listingsOf = (response) => (Array.isArray(response?.listings) ? response.listings : []);

/** Everyone else's listings to ask for, and the farmer's own to offer. */
export function useBarterListings(userId) {
  const [targetListings, setTargetListings] = useState([]);
  const [ownListings, setOwnListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [allResponse, ownResponse] = await Promise.all([
          listingsService.getListings({ limit: 100 }),
          listingsService.getListings({ limit: 100, ownerId: userId, mine: true }),
        ]);
        if (cancelled) return;
        const { own, targets } = splitBarterListings(listingsOf(allResponse), listingsOf(ownResponse), userId);
        setOwnListings(own);
        setTargetListings(targets);
      } catch (err) {
        if (cancelled) return;
        logger.error("Failed to fetch listings:", err);
        setOwnListings([]);
        setTargetListings([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return { targetListings, ownListings, loading };
}
