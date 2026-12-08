import RequestAgentModal from "@/components/agent/RequestAgentModal";
import { useAvailableAgents } from "@/hooks/useAvailableAgents";

/**
 * Asking for a field agent from the dashboard, starting in the farmer's
 * region. Agents load only once the form is opened.
 */
export default function FarmerAgentRequest({ user, isOpen, onClose }) {
  const agents = useAvailableAgents({ initialRegion: user?.region || "", limit: 6, enabled: isOpen });

  return (
    <RequestAgentModal
      isOpen={isOpen}
      onClose={onClose}
      agents={agents.agents}
      loadingAgents={agents.loadingAgents}
      agentsLoadError={agents.agentsLoadError}
      selectedRegion={agents.selectedRegion}
      onRegionChange={agents.setSelectedRegion}
      page={agents.page}
      totalPages={agents.pagination.totalPages}
      onPageChange={agents.setPage}
      onRequestAgent={agents.requestAgent}
      requestingAgentId={agents.requestingAgentId}
      requestedAgentIds={agents.requestedAgentIds}
      hasAssignedAgent={Boolean(user?.agentId)}
    />
  );
}
