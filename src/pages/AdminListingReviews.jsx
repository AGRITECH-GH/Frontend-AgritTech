import { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import OrdersPager from "@/components/admin/revenue/OrdersPager";
import ReviewCard from "@/components/admin/reviews/ReviewCard";
import SendBackDialog from "@/components/admin/reviews/SendBackDialog";
import OrdersLoadError from "@/components/orders/list/OrdersLoadError";
import { useListingReviews } from "@/hooks/useListingReviews";
import { describeQueue } from "@/lib/listingReviews";

const AdminListingReviews = () => {
  const queue = useListingReviews();
  const [sendingBack, setSendingBack] = useState(null);
  const [notice, setNotice] = useState("");

  const approve = async (listing) => {
    setNotice("");
    if (await queue.approve(listing)) setNotice(`"${listing.title}" is approved. We told the seller.`);
  };

  const sendBack = async (reason) => {
    setNotice("");
    if (!(await queue.sendBack(sendingBack, reason))) return;
    setNotice(`"${sendingBack.title}" was sent back to the seller.`);
    setSendingBack(null);
  };

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 pl-12 lg:pl-0">
          <h1 className="text-2xl font-bold text-foreground">Listing Reviews</h1>
          <p className="mt-1 text-sm text-muted">
            New listings, and published ones whose content changed. Buyers see them once you approve.
          </p>
          <p className="mt-2 text-sm font-semibold text-foreground">
            {queue.pagination && !queue.error ? describeQueue(queue.pagination.total) : ""}
          </p>
        </div>

        <p role="status" className={notice ? "mb-4 text-sm text-green-700" : "sr-only"}>
          {notice}
        </p>
        <OrdersLoadError message={queue.error} onRetry={queue.reload} />

        {queue.loading && !queue.pagination && <p className="text-sm text-muted">Loading listings…</p>}

        <div aria-busy={queue.loading} className="space-y-4">
          {queue.listings.map((listing) => (
            <ReviewCard
              key={listing.id}
              listing={listing}
              deciding={queue.decidingId === listing.id}
              error={sendingBack ? "" : queue.decisionErrors[listing.id]}
              onApprove={approve}
              onSendBack={setSendingBack}
            />
          ))}
        </div>

        {queue.pagination?.totalPages > 1 && (
          <OrdersPager
            pagination={queue.pagination}
            onPrevious={queue.previousPage}
            onNext={queue.nextPage}
          />
        )}
      </main>

      {sendingBack && (
        <SendBackDialog
          listing={sendingBack}
          saving={queue.decidingId === sendingBack.id}
          error={queue.decisionErrors[sendingBack.id]}
          onConfirm={sendBack}
          onCancel={() => setSendingBack(null)}
        />
      )}
    </AdminLayout>
  );
};

export default AdminListingReviews;
