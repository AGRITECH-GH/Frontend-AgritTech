import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { useAvailableAgents } from "@/hooks/useAvailableAgents";
import RequestAgentModal from "@/components/agent/RequestAgentModal";
import ProfileTopBar from "@/components/profile/ProfileTopBar";
import EmailVerificationCard from "@/components/profile/EmailVerificationCard";
import KycCard from "@/components/profile/KycCard";
import AgentSupportCard from "@/components/profile/AgentSupportCard";
import ProfileDetailsForm from "@/components/profile/ProfileDetailsForm";
import CommissionRateForm from "@/components/profile/CommissionRateForm";
import ChangeEmailForm from "@/components/profile/ChangeEmailForm";
import ChangePasswordForm from "@/components/profile/ChangePasswordForm";
import CloseAccountForm from "@/components/profile/CloseAccountForm";
import { getDisplayRole, hasRole } from "@/lib/userProfile";

const AGENTS_PER_PAGE = 6;

const PageHeader = ({ user }) => (
  <div className="mb-6 flex flex-col gap-1 border-b border-border/60 pb-4">
    <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
    <p className="text-sm text-gray-500">Manage your profile, security, and account preferences.</p>
    <p className="text-xs font-medium text-gray-600">Signed in as {getDisplayRole(user)}</p>
  </div>
);

export default function Profile() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const [isRequestAgentOpen, setIsRequestAgentOpen] = useState(false);

  const isAgent = hasRole(user, "AGENT");
  const isFarmer = hasRole(user, "FARMER");
  const hasAssignedAgent = Boolean(user?.agentId);

  const availableAgents = useAvailableAgents({
    initialRegion: user?.region || "",
    limit: AGENTS_PER_PAGE,
    enabled: isFarmer,
  });

  const handleAccountClosed = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-surface">
      <ProfileTopBar />

      <main className="container py-6 sm:py-8">
        <div>
          <section className="w-full rounded-3xl border border-border/60 bg-white p-4 shadow-sm sm:p-6 lg:p-7">
            <PageHeader user={user} />

            <EmailVerificationCard user={user} />
            {isFarmer && <KycCard user={user} updateUser={updateUser} />}
            {isFarmer && (
              <AgentSupportCard
                hasAgent={hasAssignedAgent}
                onRequestAgent={() => setIsRequestAgentOpen(true)}
              />
            )}

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
              <div className="space-y-5">
                <ProfileDetailsForm user={user} updateUser={updateUser} isAgent={isAgent} />
                {isAgent && <CommissionRateForm />}
                <ChangeEmailForm currentEmail={user?.email} />
              </div>

              <div className="space-y-5">
                <ChangePasswordForm />
                <CloseAccountForm email={user?.email} onClosed={handleAccountClosed} />
              </div>
            </div>
          </section>
        </div>
      </main>

      <RequestAgentModal
        isOpen={isRequestAgentOpen}
        onClose={() => setIsRequestAgentOpen(false)}
        agents={availableAgents.agents}
        loadingAgents={availableAgents.loadingAgents}
        agentsLoadError={availableAgents.agentsLoadError}
        selectedRegion={availableAgents.selectedRegion}
        onRegionChange={availableAgents.setSelectedRegion}
        page={availableAgents.page}
        totalPages={availableAgents.pagination.totalPages}
        onPageChange={availableAgents.setPage}
        onRequestAgent={availableAgents.requestAgent}
        requestingAgentId={availableAgents.requestingAgentId}
        requestedAgentIds={availableAgents.requestedAgentIds}
        hasAssignedAgent={hasAssignedAgent}
      />
    </div>
  );
}
