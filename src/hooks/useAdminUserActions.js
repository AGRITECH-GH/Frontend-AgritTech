import { useState } from "react";
import { adminService } from "@/lib";
import { logger } from "@/lib/logger";

/**
 * Enable/disable, edit and delete for the users list, with the busy row and
 * the latest success or error message. Each change shows at once, then the
 * page is fetched again so the filters and totals stay true.
 */
export const useAdminUserActions = ({ patchUser, removeUser, reload }) => {
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [deletingUserId, setDeletingUserId] = useState(null);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const toggleActive = async (user) => {
    if (!user?.id) return;

    clearMessages();
    setUpdatingUserId(user.id);

    try {
      const nextIsActive = !user.isActive;
      await adminService.updateUser(user.id, { isActive: nextIsActive });
      patchUser(user.id, { isActive: nextIsActive });
      reload();
      setSuccess(
        nextIsActive
          ? "User account enabled successfully."
          : "User account disabled successfully.",
      );
    } catch (err) {
      logger.error("Failed to update user:", err);
      setError(err.message || "Failed to update user.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  /** Returns true when saved, so the edit dialog knows to close. */
  const saveUser = async (user, form) => {
    if (!user?.id) return false;

    clearMessages();
    setUpdatingUserId(user.id);

    try {
      const changes = { role: form.role, isActive: form.isActive, isVerified: form.isVerified };
      await adminService.updateUser(user.id, changes);
      patchUser(user.id, changes);
      reload();
      setSuccess("User updated successfully.");
      return true;
    } catch (err) {
      logger.error("Failed to update user:", err);
      setError(err.message || "Failed to update user.");
      return false;
    } finally {
      setUpdatingUserId(null);
    }
  };

  const deleteUser = async (user) => {
    if (!user?.id) return;

    clearMessages();
    setDeletingUserId(user.id);

    try {
      await adminService.deleteUser(user.id);
      removeUser(user.id);
      reload();
      setSuccess("User deleted successfully.");
    } catch (err) {
      logger.error("Failed to delete user:", err);
      setError(err.message || "Failed to delete user.");
    } finally {
      setDeletingUserId(null);
    }
  };

  return {
    success,
    error,
    clearMessages,
    updatingUserId,
    deletingUserId,
    toggleActive,
    saveUser,
    deleteUser,
  };
};
