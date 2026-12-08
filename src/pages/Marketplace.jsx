import { useMemo } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoMeta from "@/components/SeoMeta";
import MarketplaceSkeleton from "@/components/ui/MarketplaceSkeleton";
import MarketplaceHero from "@/components/marketplace/browse/MarketplaceHero";
import MarketplaceFilters from "@/components/marketplace/browse/MarketplaceFilters";
import ResultsToolbar from "@/components/marketplace/browse/ResultsToolbar";
import ListingCard from "@/components/marketplace/browse/ListingCard";
import NoMatchingListings from "@/components/marketplace/browse/NoMatchingListings";
import ResultsPagination from "@/components/marketplace/browse/ResultsPagination";
import { useCategories } from "@/hooks/useCategories";
import { useMarketplaceListings } from "@/hooks/useMarketplaceListings";
import { getListingId } from "@/lib/listingDetails";
import { toMarketplaceJsonLd } from "@/lib/marketplaceListings";

const Marketplace = () => {
  const { categories } = useCategories();
  const market = useMarketplaceListings();
  const { listings, pagination } = market;

  const jsonLd = useMemo(
    () => toMarketplaceJsonLd(listings, typeof window !== "undefined" ? window.location?.origin || "" : ""),
    [listings],
  );

  if (market.loading) {
    return (
      <div className="min-h-screen bg-[#f5f6f1] text-foreground">
        <Navbar minimal />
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

  return (
    <div className="min-h-screen bg-[#f5f6f1] text-foreground">
      <SeoMeta
        title="Marketplace | FarmBridge Ghana"
        description="Buy fresh produce, pantry goods, dairy, and livestock from verified sellers on FarmBridge."
        canonicalPath="/marketplace"
        jsonLd={jsonLd}
      />
      <Navbar minimal />
      <main className="pb-12 pt-6">
        <MarketplaceHero />

        <section className="mx-auto mt-6 grid w-full max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
          <MarketplaceFilters
            draft={market.draft}
            categories={categories}
            onChange={market.setDraftField}
            onApply={market.applyFilters}
            onReset={market.clearFilters}
          />

          <div className="rounded-2xl border border-border/60 bg-white p-4 shadow-sm md:p-5">
            <ResultsToolbar total={pagination.total} sortBy={market.sortBy} onSortChange={market.setSortBy} />

            {market.error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {market.error}
              </div>
            )}

            {listings.length === 0 ? (
              <NoMatchingListings onClear={market.clearFilters} />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((listing, index) => (
                  <ListingCard key={getListingId(listing) || `listing-${index}`} listing={listing} />
                ))}
              </div>
            )}

            <ResultsPagination
              pagination={pagination}
              disabled={market.loading}
              onPrevious={market.previousPage}
              onNext={market.nextPage}
            />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Marketplace;
