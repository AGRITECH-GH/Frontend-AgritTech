import { useRef } from "react";
import { Camera, Trash2 } from "lucide-react";
import { authService } from "@/lib";
import { useActionStatus } from "@/hooks/useActionStatus";
import { validateImageFiles } from "@/lib/utils";
import { CLEARED_PROFILE_PHOTO, getInitials, getProfilePhotoUrl } from "@/lib/userProfile";
import StatusMessage from "./StatusMessage";

const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const UPLOAD_MESSAGE_VISIBLE_MS = 3000;
const PHOTO_RULES = {
  maxFiles: 1,
  maxSizeBytes: MAX_PHOTO_BYTES,
  allowedTypesError: "Please upload a JPG, PNG, or WEBP image.",
  maxSizeError: "Image must be 3MB or smaller.",
  maxFilesError: "Only one profile image is allowed.",
};

const ProfilePhotoPicker = ({ user, updateUser }) => {
  const inputRef = useRef(null);
  const status = useActionStatus();
  const photoUrl = getProfilePhotoUrl(user);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const { isValid, error } = validateImageFiles([file], PHOTO_RULES);
    if (!isValid) {
      status.fail(error);
      event.target.value = "";
      return;
    }

    const response = await status.run(() => authService.uploadProfilePhoto(file), {
      successMessage: "Profile photo updated successfully.",
      failureMessage: "Failed to upload profile photo.",
      clearMessageAfterMs: UPLOAD_MESSAGE_VISIBLE_MS,
    });
    if (response?.user) updateUser(response.user);
    event.target.value = "";
  };

  const handleDelete = async () => {
    const response = await status.run(() => authService.deleteProfilePhoto(), {
      successMessage: "Profile photo removed.",
      failureMessage: "Failed to remove profile photo.",
    });
    if (response) updateUser(response.user || CLEARED_PROFILE_PHOTO);
  };

  return (
    <div className="mb-5 rounded-xl border border-border/60 bg-surface/50 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-white text-sm font-semibold text-foreground">
          {photoUrl ? (
            <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" />
          ) : (
            getInitials(user)
          )}
        </span>

        <div className="flex-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={status.loading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Camera size={14} />
              {status.loading ? "Working..." : "Upload Photo"}
            </button>

            <button
              type="button"
              disabled={status.loading || !photoUrl}
              onClick={handleDelete}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Allowed formats: JPG, PNG, WEBP. Maximum size: 3MB.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />

          <StatusMessage status={status} spacing="mt-2" />
        </div>
      </div>
    </div>
  );
};

export default ProfilePhotoPicker;
