import { UserRoundPlus } from "lucide-react";
import SettingsCard from "./SettingsCard";

const AgentSupportCard = ({ hasAgent, onRequestAgent }) => (
  <SettingsCard>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-gray-900">Agent support</p>
        <p className="mt-1 text-sm text-gray-600">
          Need hands-on support managing listings or barter activity?
        </p>
      </div>

      <button
        type="button"
        onClick={onRequestAgent}
        disabled={hasAgent}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <UserRoundPlus size={15} />
        {hasAgent ? "Agent already assigned" : "Request an agent"}
      </button>
    </div>
  </SettingsCard>
);

export default AgentSupportCard;
