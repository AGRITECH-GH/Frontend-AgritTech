import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import Footer from "@/components/Footer";
import BarterProtocolBanner from "@/components/proposals/BarterProtocolBanner";
import BarterProposalsSkeleton from "@/components/proposals/BarterProposalsSkeleton";
import CreateBarterModal from "@/components/proposals/CreateBarterModal";
import TradeDetailsModal from "@/components/proposals/TradeDetailsModal";
import NoProposals from "@/components/proposals/page/NoProposals";
import ProposalGrid from "@/components/proposals/page/ProposalGrid";
import ProposalsHeader from "@/components/proposals/page/ProposalsHeader";
import ProposalsLoadError from "@/components/proposals/page/ProposalsLoadError";
import ProposalSearch from "@/components/proposals/page/ProposalSearch";
import ProposalTabs from "@/components/proposals/page/ProposalTabs";
import { useBarterProposals } from "@/hooks/useBarterProposals";
import { useProposalFocus } from "@/hooks/useProposalFocus";
import { useTradeDetails } from "@/hooks/useTradeDetails";

const readFocusId = (state) =>
  state?.focusBarterId !== undefined && state?.focusBarterId !== null ? String(state.focusBarterId) : null;

const BarterProposals = () => {
  const location = useLocation();
  const proposals = useBarterProposals();
  const details = useTradeDetails(proposals.updateBarterStatus);
  // Arriving from a listing's "Propose Barter Exchange" opens the form for it.
  const [barterTarget, setBarterTarget] = useState(() => location.state?.barterTargetListing ?? null);
  const [showCreateModal, setShowCreateModal] = useState(() => Boolean(barterTarget));
  const highlightedId = useProposalFocus(readFocusId(location.state), {
    loading: proposals.loading,
    proposals: proposals.barterRequests,
  });

  const { setActiveTab } = proposals;
  useEffect(() => {
    if (location.state?.fromDashboardReview) setActiveTab("received");
  }, [location.state, setActiveTab]);

  const openCreate = () => setShowCreateModal(true);

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar showSearch={false} />

      <main className="container py-6 lg:py-8">
        {proposals.loading ? (
          <BarterProposalsSkeleton />
        ) : (
          <>
            <ProposalsHeader onCreate={openCreate} />

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <ProposalTabs activeTab={proposals.activeTab} onChange={setActiveTab} stats={proposals.stats} />
              <ProposalSearch value={proposals.searchQuery} onChange={proposals.setSearchQuery} />
            </div>

            {proposals.error && <ProposalsLoadError message={proposals.error} />}

            {proposals.barterRequests.length === 0 ? (
              <NoProposals onCreate={openCreate} />
            ) : (
              <ProposalGrid
                proposals={proposals.barterRequests}
                highlightedId={highlightedId}
                updating={proposals.updating}
                onOpen={details.open}
                onStatusChange={proposals.updateBarterStatus}
              />
            )}

            <BarterProtocolBanner />
          </>
        )}
      </main>

      {!proposals.loading && (
        <>
          <CreateBarterModal
            isOpen={showCreateModal}
            onClose={() => {
              setShowCreateModal(false);
              setBarterTarget(null);
            }}
            onCreated={proposals.refreshBarterRequests}
            initialTargetListing={barterTarget}
          />

          <TradeDetailsModal
            isOpen={Boolean(details.selectedTrade)}
            trade={details.selectedTrade}
            onClose={details.close}
            canAccept={details.canAccept}
            canDecline={details.canDecline}
            isSubmitting={proposals.updating === details.selectedTrade?.id}
            actionError={details.error}
            previewStatus={details.statusPreview}
            onAccept={details.accept}
            onDecline={details.decline}
          />
        </>
      )}

      <Footer />
    </div>
  );
};

export default BarterProposals;
