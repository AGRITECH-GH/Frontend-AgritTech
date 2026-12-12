import { useEffect, useState } from "react";
import { profileService } from "@/lib";
import { PROFILE_REVIEWS_SHOWN, describeProfileLoadError, readPublicProfile } from "@/lib/publicProfile";

const EMPTY = { profile: null, stats: null, portfolio: [], reviews: [] };

/** Loads a user's public profile and their latest reviews together. */
export function usePublicProfile(userId) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(EMPTY);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const results = await Promise.allSettled([
          profileService.getPublicProfile(userId),
          profileService.getPublicReviews(userId, { page: 1, limit: PROFILE_REVIEWS_SHOWN }),
        ]);
        if (cancelled) return;
        const { error: loadError, ...loaded } = readPublicProfile(...results);
        if (loadError) {
          setError(loadError);
          return;
        }
        setData(loaded);
      } catch (err) {
        if (!cancelled) setError(describeProfileLoadError(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return { loading, error, ...data };
}
