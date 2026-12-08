import { ArrowRight } from "lucide-react";
import { useAuth } from "@/context/useAuth";
import { useRoleSetup } from "@/hooks/useRoleSetup";
import { describeMissingFields, getSetupCopy } from "@/lib/roleSetup";
import SetupCard from "@/components/roleSetup/SetupCard";
import PhoneField from "@/components/roleSetup/PhoneField";
import AgentFields from "@/components/roleSetup/AgentFields";
import FarmerFields from "@/components/roleSetup/FarmerFields";

export default function CompleteRoleSetup() {
  const { user, updateUser } = useAuth();
  const setup = useRoleSetup(user, updateUser);
  const { title, helperText } = getSetupCopy(setup.role);
  const missingSummary = describeMissingFields(setup.missingFields);

  if (setup.statusLoading) {
    return (
      <SetupCard wide={false}>
        <p className="text-sm text-gray-600">Checking your setup status...</p>
      </SetupCard>
    );
  }

  return (
    <SetupCard>
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="mt-2 text-sm text-gray-600">{helperText}</p>

      {missingSummary && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
          {missingSummary}
        </p>
      )}

      {setup.error && (
        <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {setup.error}
        </p>
      )}

      <form onSubmit={setup.handleSubmit} className="mt-6 space-y-4" noValidate>
        <PhoneField value={setup.form.phoneNumber} onChange={(value) => setup.setField("phoneNumber", value)} />

        {setup.role === "AGENT" && <AgentFields form={setup.form} setField={setup.setField} />}
        {setup.role === "FARMER" && <FarmerFields form={setup.form} setField={setup.setField} />}

        <button
          type="submit"
          disabled={setup.saving}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-500 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-green-600 disabled:opacity-70"
        >
          {setup.saving ? "Saving setup..." : "Complete setup"}
          <ArrowRight size={16} />
        </button>
      </form>
    </SetupCard>
  );
}
