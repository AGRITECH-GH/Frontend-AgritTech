import { useState } from "react";
import ActiveListingsPanel from "@/components/dashboard/ActiveListingsPanel";
import BarterOffersPanel from "@/components/dashboard/BarterOffersPanel";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import HelpBanner from "@/components/dashboard/HelpBanner";
import QuickActions from "@/components/dashboard/QuickActions";
import RecentActivity from "@/components/dashboard/RecentActivity";
import DashboardLoadError from "@/components/dashboard/farmer/DashboardLoadError";
import DashboardNotice from "@/components/dashboard/farmer/DashboardNotice";
import DashboardWelcome from "@/components/dashboard/farmer/DashboardWelcome";
import FarmerAgentRequest from "@/components/dashboard/farmer/FarmerAgentRequest";
import StatsRow from "@/components/dashboard/farmer/StatsRow";
import Footer from "@/components/Footer";
import ConfirmStatusDialog from "@/components/proposals/page/ConfirmStatusDialog";
import TradeDetailsModal from "@/components/proposals/TradeDetailsModal";
import { useDashboard } from "@/hooks/useDashboard";
import { useProposalActions } from "@/hooks/useProposalActions";
import { STATUS_ACTIONS } from "@/lib/barterProposals";

const Dashboard = () => {
  const dashboard = useDashboard();
  const actions = useProposalActions(dashboard.updateBarterStatus);
  const [viewing, setViewing] = useState(null);
  const [findingAgent, setFindingAgent] = useState(false);
  const { user } = dashboard;

  // Answering from the details closes them and asks first, as on the proposals page.
  const changeFromDetails = (status) => {
    const offer = viewing;
    setViewing(null);
    actions.requestChange(offer, status);
  };

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar />

      {dashboard.loading ? (
        <DashboardSkeleton />
      ) : (
        <main className="container py-6 lg:py-8">
          <DashboardWelcome name={user?.fullName || user?.name || ""} />

          {dashboard.error ? (
            <DashboardLoadError message={dashboard.error} onRetry={dashboard.retry} />
          ) : (
            <>
              <DashboardNotice notice={actions.notice} setNotice={actions.setNotice} />
              <StatsRow stats={dashboard.stats} />

              <div className="mb-6">
                <QuickActions />
              </div>

              <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
                <ActiveListingsPanel products={dashboard.products} />
                <div className="flex flex-col gap-6">
                  <BarterOffersPanel
                    offers={dashboard.offers}
                    updating={dashboard.updating}
                    errors={actions.errors}
                    onView={setViewing}
                    onReject={(offer) => actions.requestChange(offer, "rejected")}
                  />
                  <RecentActivity items={dashboard.activity} />
                </div>
              </div>

              <HelpBanner onFindAgent={() => setFindingAgent(true)} />
            </>
          )}
        </main>
      )}

      <TradeDetailsModal
        isOpen={Boolean(viewing)}
        trade={viewing}
        onClose={() => setViewing(null)}
        canAccept
        canDecline
        declineLabel={STATUS_ACTIONS.rejected.button}
        onAccept={() => changeFromDetails("accepted")}
        onDecline={() => changeFromDetails("rejected")}
      />

      <ConfirmStatusDialog
        confirming={actions.confirming}
        updating={Boolean(actions.confirming) && dashboard.updating === actions.confirming.proposal.id}
        onConfirm={actions.confirmChange}
        onKeep={actions.keep}
      />

      <FarmerAgentRequest user={user} isOpen={findingAgent} onClose={() => setFindingAgent(false)} />

      <Footer />
    </div>
  );
};

export default Dashboard;
