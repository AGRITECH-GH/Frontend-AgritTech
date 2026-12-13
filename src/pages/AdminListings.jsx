import { useSearchParams } from "react-router-dom";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminListingsSkeleton from "@/components/admin/AdminListingsSkeleton";
import AdminListingsHeader from "@/components/admin/listings/AdminListingsHeader";
import ListingFilters from "@/components/admin/listings/ListingFilters";
import ListingsLoadError from "@/components/admin/listings/ListingsLoadError";
import ListingsTable from "@/components/admin/listings/ListingsTable";
import NoListings from "@/components/admin/listings/NoListings";
import ResultsPagination from "@/components/ui/ResultsPagination";
import { useAdminListings } from "@/hooks/useAdminListings";
import { useCategories } from "@/hooks/useCategories";
import { describeListingCount } from "@/lib/adminListings";

const ListingsResults = ({ page }) => {
  if (page.error) return <ListingsLoadError message={page.error} onRetry={page.retry} />;
  if (!page.loaded) return <AdminListingsSkeleton />;
  if (page.listings.length === 0) return <NoListings filtered={page.filtered} onClear={page.clearFilters} />;

  return (
    <>
      <ListingsTable listings={page.listings} />
      <ResultsPagination
        pagination={page.pagination}
        disabled={page.loading}
        onPrevious={page.goToPreviousPage}
        onNext={page.goToNextPage}
      />
    </>
  );
};

const AdminListings = () => {
  const [searchParams] = useSearchParams();
  const page = useAdminListings({ initialLocation: searchParams.get("location") || "" });
  const { categories } = useCategories();

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <AdminListingsHeader />
        <ListingFilters
          filters={page.filters}
          setFilter={page.setFilter}
          priceProblem={page.priceProblem}
          categories={categories}
          filtered={page.filtered}
          onClear={page.clearFilters}
          limit={page.limit}
          changePageSize={page.changePageSize}
        />
        <div aria-live="polite" className="mb-3 min-h-5 text-sm text-muted">
          {page.loaded && !page.error ? describeListingCount(page.pagination.total) : ""}
        </div>
        <div aria-busy={page.loading} className={page.loading && page.loaded ? "opacity-60 transition-opacity" : undefined}>
          <ListingsResults page={page} />
        </div>
      </main>
    </AdminLayout>
  );
};

export default AdminListings;
