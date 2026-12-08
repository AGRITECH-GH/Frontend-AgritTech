import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ActiveProductsTable from "@/components/dashboard/ActiveProductsTable";
import BarterOffersPanel from "@/components/dashboard/BarterOffersPanel";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import HelpBanner from "@/components/dashboard/HelpBanner";
import QuickActions from "@/components/dashboard/QuickActions";
import RecentActivity from "@/components/dashboard/RecentActivity";
import ActionNotice from "@/components/dashboard/farmer/ActionNotice";
import DashboardWelcome from "@/components/dashboard/farmer/DashboardWelcome";
import FarmerAgentRequest from "@/components/dashboard/farmer/FarmerAgentRequest";
import StatsRow from "@/components/dashboard/farmer/StatsRow";
import Footer from "@/components/Footer";
import TradeDetailsModal from "@/components/proposals/TradeDetailsModal";
import { useDashboard } from "@/hooks/useDashboard";
import { useOfferReview } from "@/hooks/useOfferReview";

const Dashboard = () => {
  const navigate = useNavigate();
  const dashboard = useDashboard();
  const review = useOfferReview({ acceptOffer: dashboard.reviewOffer, declineOffer: dashboard.declineOffer });
  const [isRequestAgentOpen, setIsRequestAgentOpen] = useState(false);
  const { user, processingOfferId } = dashboard;

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar />

      {dashboard.loading ? (
        <DashboardSkeleton />
      ) : (
        <main className="container py-6 lg:py-8">
          <DashboardWelcome name={user?.name || user?.fullName || "Farmer"} />
          <ActionNotice notice={dashboard.actionNotice} onDismiss={dashboard.clearActionNotice} />
          <StatsRow stats={dashboard.stats} />

          <div className="mb-6">
            <QuickActions
              onAddProduct={() => navigate("/farmer/inventory/add-product")}
              onViewLedger={() => navigate("/farmer/ledger")}
            />
          </div>

          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
            <ActiveProductsTable products={dashboard.products} onViewAll={() => navigate("/farmer/inventory")} />
            <div className="flex flex-col gap-6">
              <BarterOffersPanel
                offers={dashboard.barterOffers}
                newCount={dashboard.newBarterCount}
                processingOfferId={processingOfferId}
                onReview={review.open}
                onDecline={dashboard.declineOffer}
              />
              <RecentActivity items={dashboard.activity} onViewHistory={() => navigate("/activity")} />
            </div>
          </div>

          <HelpBanner onCallAgent={() => setIsRequestAgentOpen(true)} onKnowledgeBase={() => {}} />
        </main>
      )}

      {!dashboard.loading && (
        <>
          <TradeDetailsModal
            isOpen={Boolean(review.selectedTrade)}
            trade={review.selectedTrade}
            onClose={review.close}
            canAccept
            canDecline
            isSubmitting={processingOfferId === review.selectedTrade?.id}
            actionError={review.error}
            previewStatus={review.previewStatus}
            onAccept={review.accept}
            onDecline={review.decline}
          />
          <FarmerAgentRequest user={user} isOpen={isRequestAgentOpen} onClose={() => setIsRequestAgentOpen(false)} />
        </>
      )}

      <Footer />
    </div>
  );
};

export default Dashboard;
