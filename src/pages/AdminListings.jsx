import AdminLayout from "@/components/admin/AdminLayout";
import AdminListingsSkeleton from "@/components/admin/AdminListingsSkeleton";
import AdminListingsHeader from "@/components/admin/listings/AdminListingsHeader";
import ListingFilters from "@/components/admin/listings/ListingFilters";
import ListingsLoadError from "@/components/admin/listings/ListingsLoadError";
import ListingsPagination from "@/components/admin/listings/ListingsPagination";
import ListingsTable from "@/components/admin/listings/ListingsTable";
import { useAdminListings } from "@/hooks/useAdminListings";

const AdminListings = () => {
  const page = useAdminListings();

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <AdminListingsHeader />
        {page.loading ? (
          <AdminListingsSkeleton />
        ) : (
          <>
            <ListingFilters
              filters={page.filters}
              setFilter={page.setFilter}
              limit={page.limit}
              changePageSize={page.changePageSize}
              onApply={page.applyFilters}
              onClear={page.clearFilters}
            />
            {page.error && <ListingsLoadError message={page.error} />}
            <ListingsTable listings={page.listings} />
            <ListingsPagination
              pagination={page.pagination}
              onPrevious={page.goToPreviousPage}
              onNext={page.goToNextPage}
            />
          </>
        )}
      </main>
    </AdminLayout>
  );
};

export default AdminListings;
