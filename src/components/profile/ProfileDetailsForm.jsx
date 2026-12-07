import { useState } from "react";
import { User, Mail, Phone, MapPin, FileText } from "lucide-react";
import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";
import { profileFormFor, toProfileUpdate } from "@/lib/accountForms";
import { GHANA_REGIONS } from "@/lib/ghanaRegions";
import ProfilePhotoPicker from "./ProfilePhotoPicker";
import StatusMessage from "./StatusMessage";
import SubmitButton from "./SubmitButton";

const INPUT_WITH_ICON =
  "w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary/50";
const ICON = "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400";

const ProfileDetailsForm = ({ user, updateUser, isAgent }) => {
  const [form, setForm] = useState(() => profileFormFor(user));
  const status = useActionStatus();
  const fieldSetter = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const response = await status.run(() => authService.editProfile(toProfileUpdate(form, { isAgent })), {
      successMessage: "Profile updated successfully",
      failureMessage: "Failed to update profile.",
    });
    if (response) updateUser(response.user || {});
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Profile Details</h2>

      <ProfilePhotoPicker user={user} updateUser={updateUser} />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="block text-sm text-gray-700">
          Full Name
          <div className="relative mt-1">
            <User className={ICON} />
            <input value={form.fullName} onChange={fieldSetter("fullName")} className={INPUT_WITH_ICON} />
          </div>
        </label>

        <label className="block text-sm text-gray-700">
          Email
          <div className="relative mt-1">
            <Mail className={ICON} />
            <input
              value={user?.email || ""}
              readOnly
              className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-2.5 pl-10 pr-3 text-sm text-gray-500"
            />
          </div>
        </label>

        <label className="block text-sm text-gray-700">
          Phone Number
          <div className="relative mt-1">
            <Phone className={ICON} />
            <input value={form.phoneNumber} onChange={fieldSetter("phoneNumber")} className={INPUT_WITH_ICON} />
          </div>
        </label>

        <label className="block text-sm text-gray-700">
          Region
          <div className="relative mt-1">
            <MapPin className={ICON} />
            <select value={form.region} onChange={fieldSetter("region")} className={INPUT_WITH_ICON}>
              <option value="">Select region</option>
              {GHANA_REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>
        </label>
      </div>

      {isAgent && (
        <label className="mt-3 block text-sm text-gray-700">
          Bio
          <div className="relative mt-1">
            <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <textarea rows={3} value={form.bio} onChange={fieldSetter("bio")} className={INPUT_WITH_ICON} />
          </div>
        </label>
      )}

      <SubmitButton disabled={status.loading}>{status.loading ? "Saving..." : "Save profile"}</SubmitButton>
      <StatusMessage status={status} />
    </form>
  );
};

export default ProfileDetailsForm;
