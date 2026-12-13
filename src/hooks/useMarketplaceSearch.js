import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { buildMarketplaceSearchPath } from "@/lib/navbarUser";

/**
 * The navbar's marketplace search. The box follows the address, so
 * clearing a search elsewhere empties it.
 */
export function useMarketplaceSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const urlSearch = new URLSearchParams(location.search).get("search") || "";
  const [search, setSearch] = useState(urlSearch);
  const [searchFor, setSearchFor] = useState(urlSearch);
  if (searchFor !== urlSearch) {
    setSearchFor(urlSearch);
    setSearch(urlSearch);
  }

  const submit = (event) => {
    event.preventDefault();
    navigate(buildMarketplaceSearchPath(location, search));
  };

  return { search, setSearch, submit };
}
