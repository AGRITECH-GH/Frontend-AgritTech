import { useState } from "react";
import { useLocation } from "react-router-dom";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import Footer from "@/components/Footer";
import BarterProposalsSkeleton from "@/components/proposals/BarterProposalsSkeleton";
import CreateBarterModal from "@/components/proposals/CreateBarterModal";
import TradeDetailsModal from "@/components/proposals/TradeDetailsModal";
import ConfirmStatusDialog from "@/components/proposals/page/ConfirmStatusDialog";
import NoProposals from "@/components/proposals/page/NoProposals";
import ProposalGrid from "@/components/proposals/page/ProposalGrid";
import ProposalNotice from "@/components/proposals/page/ProposalNotice";
import ProposalsHeader from "@/components/proposals/page/ProposalsHeader";
import ProposalsLoadError from "@/components/proposals/page/ProposalsLoadError";
import ProposalSearch from "@/components/proposals/page/ProposalSearch";
import ProposalTabs from "@/components/proposals/page/ProposalTabs";
import { useBarterProposals } from "@/hooks/useBarterProposals";
import { useProposalActions } from "@/hooks/useProposalActions";
import { STATUS_ACTIONS } from "@/lib/barterProposals";

const BarterProposals = () => {
  const location = useLocation();
  const proposals = useBarterProposals();
  const actions = useProposalActions(proposals.updateBarterStatus);
  // Arriving from a listing's "Propose Barter Exchange" opens the form for it.
  const [barterTarget, setBarterTarget] = useState(() => location.state?.barterTargetListing ?? null);
  const [showCreateModal, setShowCreateModal] = useState(() => Boolean(barterTarget));
  const [viewing, setViewing] = useState(null);

  const openCreate = (target = null) => {
    actions.setNotice(null);
    setBarterTarget(target);
    setShowCreateModal(true);
  };

  const onCreated = async ({ photosFailed } = {}) => {
    actions.setNotice(
      photosFailed
        ? { tone: "warning", message: "Your proposal was sent, but its photos couldn't be uploaded. It's on its way without them." }
        : { tone: "success", message: "Your proposal was sent." },
    );
    await proposals.refreshQuietly();
  };

  // Changing a status from the details closes them and asks first.
  const changeFromDetails = (status) => {
    const proposal = viewing;
    setViewing(null);
    actions.requestChange(proposal, status);
  };

  const listFailed = proposals.error && !proposals.hasAny;

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar showSearch={false} />

      <main className="container py-6 lg:py-8">
        {proposals.loading ? (
          <BarterProposalsSkeleton />
        ) : (
          <>
            <ProposalsHeader onCreate={() => openCreate()} />

            <ProposalNotice notice={actions.notice} onDismiss={() => actions.setNotice(null)} />

            {proposals.error && <ProposalsLoadError message={proposals.error} onRetry={proposals.retry} />}

            {!listFailed && (
              <>
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <ProposalTabs activeTab={proposals.activeTab} onChange={proposals.setActiveTab} counts={proposals.counts} />
                  <ProposalSearch value={proposals.searchQuery} onChange={proposals.setSearchQuery} />
                </div>

                {proposals.barterRequests.length === 0 ? (
                  <NoProposals hasAny={proposals.hasAny} onCreate={() => openCreate()} onShowAll={proposals.clearFilters} />
                ) : (
                  <ProposalGrid
                    proposals={proposals.barterRequests}
                    updating={proposals.updating}
                    actions={actions}
                    onViewDetails={setViewing}
                    onOfferAgain={(proposal) => openCreate(proposal.targetListing)}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      <CreateBarterModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setBarterTarget(null);
        }}
        onCreated={onCreated}
        initialTargetListing={barterTarget}
      />

      <TradeDetailsModal
        isOpen={Boolean(viewing)}
        trade={viewing}
        onClose={() => setViewing(null)}
        canAccept={Boolean(viewing?.canAcceptReject)}
        canDecline={Boolean(viewing?.canAcceptReject || viewing?.canCancel)}
        declineLabel={viewing?.canCancel ? STATUS_ACTIONS.cancelled.button : STATUS_ACTIONS.rejected.button}
        onAccept={() => changeFromDetails("accepted")}
        onDecline={() => changeFromDetails(viewing?.canCancel ? "cancelled" : "rejected")}
      />

      <ConfirmStatusDialog
        confirming={actions.confirming}
        updating={Boolean(actions.confirming) && proposals.updating === actions.confirming.proposal.id}
        onConfirm={actions.confirmChange}
        onKeep={actions.keep}
      />

      <Footer />
    </div>
  );
};

export default BarterProposals;
