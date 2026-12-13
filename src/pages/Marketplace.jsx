import { useMemo, useRef } from "react";
import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";
import Footer from "@/components/Footer";
import SeoMeta from "@/components/SeoMeta";
import MarketplaceSkeleton from "@/components/ui/MarketplaceSkeleton";
import MarketplaceHero from "@/components/marketplace/browse/MarketplaceHero";
import CategoryChips from "@/components/marketplace/browse/CategoryChips";
import MarketplaceFilters from "@/components/marketplace/browse/MarketplaceFilters";
import ResultsToolbar from "@/components/marketplace/browse/ResultsToolbar";
import ListingCard from "@/components/marketplace/browse/ListingCard";
import ListingsLoadError from "@/components/marketplace/browse/ListingsLoadError";
import NoMatchingListings from "@/components/marketplace/browse/NoMatchingListings";
import ResultsPagination from "@/components/ui/ResultsPagination";
import { useCategories } from "@/hooks/useCategories";
import { useMarketplaceListings } from "@/hooks/useMarketplaceListings";
import { getListingId } from "@/lib/listingDetails";
import { toMarketplaceJsonLd } from "@/lib/marketplaceListings";
import { reducedMotion } from "@/motionConfig";

const Marketplace = () => {
  const { categories } = useCategories();
  const market = useMarketplaceListings();
  const { listings, pagination } = market;
  const resultsRef = useRef(null);

  const jsonLd = useMemo(
    () => toMarketplaceJsonLd(listings, typeof window !== "undefined" ? window.location?.origin || "" : ""),
    [listings],
  );

  // Only the first load replaces the page; later loads dim the results, so
  // the filters keep their values and the page keeps its place.
  if (!market.hasLoaded) {
    return (
      <div className="min-h-screen bg-[#f5f6f1] text-foreground">
        <MarketplaceNavbar />
        <main className="pb-12 pt-6">
          <MarketplaceHero />
          <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <MarketplaceSkeleton />
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  const goToPage = (page) => {
    market.goToPage(page);
    resultsRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#f5f6f1] text-foreground">
      <SeoMeta
        title="Marketplace | FarmBridge Ghana"
        description="Buy fresh produce, pantry goods, dairy, and livestock from farmers and sellers across Ghana on FarmBridge."
        canonicalPath="/marketplace"
        jsonLd={jsonLd}
      />
      <MarketplaceNavbar />
      <main className="pb-12 pt-6">
        <MarketplaceHero />
        <CategoryChips categories={categories} selected={market.filters.category} onSelect={market.chooseCategory} />

        <section className="mx-auto mt-6 grid w-full max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
          <MarketplaceFilters
            draft={market.draft}
            applied={market.filters}
            priceError={market.priceError}
            categories={categories}
            onChange={market.setDraftField}
            onApply={market.applyFilters}
            onReset={market.clearFilters}
          />

          <div
            ref={resultsRef}
            aria-busy={market.loading}
            className="scroll-mt-28 rounded-2xl border border-border/60 bg-white p-4 shadow-sm md:p-5"
          >
            <ResultsToolbar
              total={market.loadError ? null : pagination.total}
              totalPages={pagination.totalPages}
              search={market.search}
              onClearSearch={market.clearSearch}
              sortBy={market.sortBy}
              onSortChange={market.setSortBy}
            />

            <div className={`transition-opacity ${market.loading ? "pointer-events-none opacity-50" : ""}`}>
              {market.loadError ? (
                <ListingsLoadError message={market.loadError} onRetry={market.retry} />
              ) : listings.length === 0 ? (
                <NoMatchingListings filtered={market.isFiltered} onClear={market.clearFilters} />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {listings.map((listing, index) => (
                    <ListingCard key={getListingId(listing) || `listing-${index}`} listing={listing} />
                  ))}
                </div>
              )}
            </div>

            <ResultsPagination
              pagination={pagination}
              disabled={market.loading}
              onPrevious={() => goToPage(pagination.page - 1)}
              onNext={() => goToPage(pagination.page + 1)}
            />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Marketplace;
