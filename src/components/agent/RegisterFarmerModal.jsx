import { X } from "lucide-react";
import DocumentField from "@/components/agent/registerFarmer/DocumentField";
import FormActions from "@/components/agent/registerFarmer/FormActions";
import FormField from "@/components/agent/registerFarmer/FormField";
import RegionSelect from "@/components/agent/registerFarmer/RegionSelect";
import TextInput from "@/components/agent/registerFarmer/TextInput";
import { useFarmerRegistration } from "@/hooks/useFarmerRegistration";
import { KYC_DOCUMENTS } from "@/lib/farmerRegistration";

const [NATIONAL_ID, FARM_REGISTRATION, BUSINESS_CERTIFICATE] = KYC_DOCUMENTS;

const RegisterFarmerModal = ({ isOpen, onClose, onSubmit, isSubmitting }) => {
  const form = useFarmerRegistration({ onSubmit, onClose });
  const { values, errors, change } = form;

  if (!isOpen) return null;

  const documentField = (document) => (
    <DocumentField document={document} file={values[document.field]} error={errors[document.field]} onChange={change} />
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div className="absolute inset-0" onClick={form.close} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-farmer-title"
        className="relative z-[101] w-full max-w-xl rounded-2xl border border-border/60 bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="register-farmer-title" className="text-lg font-bold text-foreground">
              Register New Farmer
            </h2>
            <p className="mt-1 text-sm text-muted">Add a farmer and assign their region.</p>
          </div>
          <button
            type="button"
            onClick={form.close}
            className="rounded-full p-1.5 text-muted transition-colors hover:bg-surface hover:text-foreground"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={form.submit} className="space-y-4">
          <FormField id="fullName" label="Full Name" error={errors.fullName}>
            <TextInput id="fullName" value={values.fullName} onChange={change} placeholder="e.g. Kwame Nkrumah" />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="email" label="Email" error={errors.email}>
              <TextInput id="email" type="email" value={values.email} onChange={change} placeholder="farmer@example.com" />
            </FormField>
            <FormField id="password" label="Password" error={errors.password}>
              <TextInput
                id="password"
                type="password"
                value={values.password}
                onChange={change}
                placeholder="At least 8 characters"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="region" label="Region" error={errors.region}>
              <RegionSelect value={values.region} onChange={change} />
            </FormField>
            <FormField id="phoneNumber" label="Phone Number" error={errors.phoneNumber}>
              <TextInput
                id="phoneNumber"
                type="tel"
                value={values.phoneNumber}
                onChange={change}
                placeholder="e.g. +233 20 123 4567"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {documentField(NATIONAL_ID)}
            {documentField(FARM_REGISTRATION)}
          </div>

          {documentField(BUSINESS_CERTIFICATE)}

          {form.submitError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {form.submitError}
            </div>
          )}

          <FormActions canSubmit={form.isComplete} isSubmitting={isSubmitting} onCancel={form.close} />
        </form>
      </div>
    </div>
  );
};

export default RegisterFarmerModal;
