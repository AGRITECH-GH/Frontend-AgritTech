import AdminLayout from "@/components/admin/AdminLayout";
import KycPageHeader from "@/components/admin/kyc/KycPageHeader";
import KycQueueControls from "@/components/admin/kyc/KycQueueControls";
import KycSummary from "@/components/admin/kyc/KycSummary";
import KycNotices from "@/components/admin/kyc/KycNotices";
import KycSubmissionList from "@/components/admin/kyc/KycSubmissionList";
import KycSubmissionDetails from "@/components/admin/kyc/KycSubmissionDetails";
import EmailDeliveryCard from "@/components/admin/kyc/EmailDeliveryCard";
import KycDecisionActions from "@/components/admin/kyc/KycDecisionActions";
import KycDecisionRecord from "@/components/admin/kyc/KycDecisionRecord";
import KycDocuments from "@/components/admin/kyc/KycDocuments";
import KycQueueCleared from "@/components/admin/kyc/KycQueueCleared";
import KycConfirmDecisionDialog from "@/components/admin/kyc/KycConfirmDecisionDialog";
import { useKycFeedback } from "@/hooks/useKycFeedback";
import { useKycQueue } from "@/hooks/useKycQueue";
import { useKycDetails } from "@/hooks/useKycDetails";
import { useKycDecisions } from "@/hooks/useKycDecisions";
import { useKycCounts } from "@/hooks/useKycCounts";

const AdminKYC = () => {
  const feedback = useKycFeedback();
  const queue = useKycQueue();
  const details = useKycDetails(queue.selectedId, feedback);
  const decisions = useKycDecisions({ queue, details, feedback });
  const counts = useKycCounts(queue.version);


  const selected = details.submission;
  const selectedDelivery = selected ? decisions.deliveryFor(selected) : null;
  const actionsDisabled = decisions.deciding || details.loading;

  const selectQueue = (key) => {
    queue.selectQueue(key);
    feedback.clear();
  };

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <KycPageHeader
          onSearch={queue.search}
          onRefresh={queue.refresh}
          refreshDisabled={queue.loading || queue.refreshing}
          refreshing={queue.refreshing}
        />

        <KycQueueControls
          queue={queue.queue}
          onSelectQueue={selectQueue}
          reviewedStatus={queue.reviewedStatus}
          onFilterReviewed={queue.filterReviewed}
        />

        <KycSummary counts={counts} />

        <KycNotices loadError={queue.error} success={feedback.success} error={feedback.error} />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <KycSubmissionList
            queue={queue.queue}
            submissions={queue.submissions}
            loading={queue.loading}
            selectedId={queue.selectedId}
            onSelect={queue.select}
            pagination={queue.pagination}
            page={queue.page}
            onPageChange={queue.goToPage}
          />

          <section className="space-y-6">
            {selected ? (
              <>
                <KycSubmissionDetails submission={selected}>
                  {selected.kycStatus !== "PENDING" ? (
                    <div className="mt-6">
                      <EmailDeliveryCard
                        deliveryState={selectedDelivery.state}
                        deliveryAction={selectedDelivery.action}
                      />
                    </div>
                  ) : null}

                  {selected.kycStatus === "PENDING" ? (
                    <KycDecisionActions
                      disabled={actionsDisabled}
                      onApprove={() => decisions.request("approve")}
                      onReject={() => decisions.request("reject")}
                      rejectReason={details.rejectReason}
                      onRejectReasonChange={details.setRejectReason}
                    />
                  ) : (
                    <KycDecisionRecord
                      submission={selected}
                      disabled={actionsDisabled}
                      onResend={decisions.resendEmail}
                    />
                  )}
                </KycSubmissionDetails>

                <KycDocuments submission={selected} loading={details.loading} />
              </>
            ) : (
              <KycQueueCleared queue={queue.queue} />
            )}
          </section>
        </div>

        {decisions.confirming && selected ? (
          <KycConfirmDecisionDialog
            decision={decisions.confirming}
            submission={selected}
            reason={details.rejectReason}
            onConfirm={decisions.confirm}
            onCancel={decisions.cancel}
          />
        ) : null}
      </main>
    </AdminLayout>
  );
};

export default AdminKYC;
