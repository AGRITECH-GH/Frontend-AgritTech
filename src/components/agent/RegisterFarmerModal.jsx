import { useId } from "react";
import DocumentField from "@/components/agent/registerFarmer/DocumentField";
import FormActions from "@/components/agent/registerFarmer/FormActions";
import FormField from "@/components/agent/registerFarmer/FormField";
import PasswordInput from "@/components/agent/registerFarmer/PasswordInput";
import { inputClass } from "@/components/agent/registerFarmer/fieldStyles";
import ModalDialog from "@/components/ui/ModalDialog";
import { useFarmerRegistration } from "@/hooks/useFarmerRegistration";
import { GHANA_REGIONS } from "@/lib/ghanaRegions";
import { KYC_DOCUMENTS, PASSWORD_HINT } from "@/lib/farmerRegistration";

/**
 * An agent registering a farmer they work with. Mount it only while open:
 * closing it throws away what was typed, password and documents included.
 */
const RegisterFarmerModal = ({ onClose, onSubmit, isSubmitting }) => {
  const baseId = useId();
  const idFor = (field) => `${baseId}-${field}`;
  const form = useFarmerRegistration({
    onSubmit,
    onInvalid: (field) => document.getElementById(idFor(field))?.focus(),
  });
  const { values, errors, change, leave } = form;

  // The props every text-like control shares, for one field.
  const textProps = (field) => ({
    value: values[field],
    onChange: (e) => change(field, e.target.value),
    onBlur: () => leave(field),
  });

  return (
    <ModalDialog
      id={idFor("dialog")}
      title="Register a farmer"
      description="Create an account for a farmer you work with. An admin will check their documents."
      size="lg"
      onDismiss={isSubmitting ? undefined : onClose}
    >
      <form
        onSubmit={form.submit}
        noValidate
        autoComplete="off"
        className="mt-5 space-y-4"
      >
        <FormField
          id={idFor("fullName")}
          label="Full name"
          hint="As it appears on their ID."
          error={errors.fullName}
        >
          {(field) => (
            <input
              {...field}
              {...textProps("fullName")}
              type="text"
              autoComplete="off"
              className={inputClass(errors.fullName)}
            />
          )}
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id={idFor("email")} label="Email" error={errors.email}>
            {(field) => (
              <input
                {...field}
                {...textProps("email")}
                type="email"
                inputMode="email"
                autoComplete="off"
                className={inputClass(errors.email)}
              />
            )}
          </FormField>
          <FormField
            id={idFor("password")}
            label="Temporary password"
            hint={PASSWORD_HINT}
            error={errors.password}
          >
            {(field) => (
              <PasswordInput
                {...field}
                {...textProps("password")}
                invalid={Boolean(errors.password)}
              />
            )}
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id={idFor("region")} label="Region" error={errors.region}>
            {(field) => (
              <select
                {...field}
                {...textProps("region")}
                className={inputClass(errors.region)}
              >
                <option value="">Choose a region</option>
                {GHANA_REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField
            id={idFor("phoneNumber")}
            label="Phone number"
            error={errors.phoneNumber}
          >
            {(field) => (
              <input
                {...field}
                {...textProps("phoneNumber")}
                type="tel"
                autoComplete="off"
                placeholder="020 123 4567"
                className={inputClass(errors.phoneNumber)}
              />
            )}
          </FormField>
        </div>

        <fieldset className="space-y-4">
          <legend className="mb-2 text-sm font-semibold text-foreground">
            Their documents
          </legend>
          {KYC_DOCUMENTS.map((doc) => (
            <DocumentField
              key={doc.field}
              id={idFor(doc.field)}
              document={doc}
              file={values[doc.field]}
              error={errors[doc.field]}
              onChoose={form.chooseDocument}
            />
          ))}
        </fieldset>

        {form.submitError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {form.submitError}
          </p>
        )}

        <FormActions isSubmitting={isSubmitting} onCancel={onClose} />
      </form>
    </ModalDialog>
  );
};

export default RegisterFarmerModal;
