import { Search } from "lucide-react";
import { useMarketplaceSearch } from "@/hooks/useMarketplaceSearch";

export default function MarketplaceSearchForm() {
  const { search, setSearch, submit } = useMarketplaceSearch();

  return (
    <form role="search" onSubmit={submit} className="mx-2 flex w-full max-w-[185px] flex-1 sm:mx-4 sm:max-w-none">
      <div className="flex h-9 w-full items-center overflow-hidden rounded-full bg-white pl-3 pr-1 sm:h-10 sm:pl-4">
        <Search className="h-3.5 w-3.5 shrink-0 text-gray-400 sm:h-4 sm:w-4" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search produce…"
          aria-label="Search the marketplace"
          className="min-w-0 flex-1 bg-transparent pl-1.5 text-sm text-gray-700 outline-none placeholder:text-gray-400 sm:pl-2"
        />
        <button
          type="submit"
          className="mr-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-500 text-white transition-colors hover:bg-green-600 sm:h-8 sm:w-8"
          aria-label="Search"
        >
          <Search className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </button>
      </div>
    </form>
  );
}
