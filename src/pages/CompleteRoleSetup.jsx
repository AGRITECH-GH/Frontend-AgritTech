import { AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/useAuth";
import { useRoleSetup } from "@/hooks/useRoleSetup";
import { describeRemaining, getSetupCopy } from "@/lib/roleSetup";
import SetupHeader from "@/components/roleSetup/SetupHeader";
import SetupCard from "@/components/roleSetup/SetupCard";
import SetupSkeleton from "@/components/roleSetup/SetupSkeleton";
import SetupStatusError from "@/components/roleSetup/SetupStatusError";
import PhoneField from "@/components/roleSetup/PhoneField";
import AgentFields from "@/components/roleSetup/AgentFields";
import FarmerFields from "@/components/roleSetup/FarmerFields";

const submitLabel = ({ saving, uploadingDocuments }) => {
  if (!saving) return "Finish setup";
  return uploadingDocuments ? "Uploading your documents…" : "Saving…";
};

const SetupForm = ({ setup }) => {
  const { title, helperText } = getSetupCopy(setup.role);
  const remaining = describeRemaining(setup.missingFields);
  const fieldProps = {
    form: setup.form,
    setField: setup.setField,
    errors: setup.fieldErrors,
    fieldId: setup.fieldId,
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {remaining && (
          <span className="mt-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
            {remaining}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-muted">{helperText}</p>

      {setup.error && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          {setup.error}
        </p>
      )}

      <form onSubmit={setup.handleSubmit} className="mt-6 space-y-4" noValidate>
        <PhoneField
          id={setup.fieldId("phoneNumber")}
          value={setup.form.phoneNumber}
          onChange={(value) => setup.setField("phoneNumber", value)}
          error={setup.fieldErrors.phoneNumber}
        />

        {setup.role === "AGENT" && <AgentFields {...fieldProps} commissionRange={setup.commissionRange} />}
        {setup.role === "FARMER" && <FarmerFields {...fieldProps} missingFields={setup.missingFields} />}

        <Button type="submit" disabled={setup.saving} className="mt-2 w-full">
          {submitLabel(setup)}
          {!setup.saving && <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />}
        </Button>
      </form>
    </>
  );
};

export default function CompleteRoleSetup() {
  const { user, updateUser, logout } = useAuth();
  const setup = useRoleSetup(user, updateUser);

  let body;
  if (setup.statusLoading) body = <SetupSkeleton />;
  else if (setup.statusError) body = <SetupStatusError message={setup.statusError} onRetry={setup.retryStatus} />;
  else body = <SetupForm setup={setup} />;

  return (
    <div className="min-h-screen bg-[#f5f6f1]">
      <SetupHeader name={user?.fullName} onSignOut={logout} />
      <main className="px-4 py-8 sm:py-10">
        <SetupCard>{body}</SetupCard>
      </main>
    </div>
  );
}
