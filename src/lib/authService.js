// Authentication API Service
import api from "./api";

const GOOGLE_OAUTH_URL =
  import.meta.env.VITE_GOOGLE_OAUTH_URL ||
  `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/auth/google`;

const authService = {
  /**
   * Register a new user account
   * @param {Object|FormData} userData - { fullName, email, password, role, assignedRegion?, commissionRate?, bio? } or FormData
   * @returns {Promise} { message, accessToken, user }
   */
  register: (userData) =>
    api.apiFetch("/api/auth/register", {
      method: "POST",
      body: userData instanceof FormData ? userData : JSON.stringify(userData),
    }),

  /**
   * Login user
   * @param {Object} credentials - { email, password, rememberMe? }
   * @returns {Promise} { message, accessToken, user }
   */
  login: (credentials) =>
    api.apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  /**
   * Start Google OAuth sign-in/sign-up flow
   * @param {string} [role] - Optional role ('BUYER', 'FARMER', 'AGENT')
   */
  signInWithGoogle: (role) => {
    const url = role
      ? `${GOOGLE_OAUTH_URL}?role=${encodeURIComponent(role)}`
      : GOOGLE_OAUTH_URL;
    window.location.assign(url);
  },

  /**
   * Exchange Google OAuth code for an access token
   * @param {string} code - OAuth authorization code
   * @returns {Promise} { accessToken }
   */
  exchangeGoogleCode: (code) =>
    api.apiFetch("/api/auth/google/exchange", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),

  /**
   * Get role setup completion status for authenticated user
   * @returns {Promise} { role, roleSetupComplete, missingFields }
   */
  getRoleSetupStatus: () => api.apiFetch("/api/auth/role-setup-status"),

  /**
   * Complete role-specific onboarding fields
   * @param {Object|FormData} payload
   * @returns {Promise} { message, roleSetupComplete, missingFields, user }
   */
  completeRoleSetup: (payload) =>
    api.apiFetch("/api/auth/complete-role-setup", {
      method: "POST",
      body: payload instanceof FormData ? payload : JSON.stringify(payload),
    }),

  /**
   * Refresh access token using httpOnly cookie
   * @returns {Promise} { accessToken }
   */
  refreshToken: () =>
    api.apiFetch("/api/auth/refresh", {
      method: "POST",
    }),

  /**
   * Logout user
   * @returns {Promise} { message }
   */
  logout: () =>
    api.apiFetch("/api/auth/logout", {
      method: "POST",
    }),

  /**
   * Verify email with token
   * @param {string} token - Verification token from email
   * @returns {Promise} { message, accessToken, user }
   */
  verifyEmail: (token) =>
    api.apiFetch("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    }),

  /**
   * Resend verification email
   * @param {string} email - User email
   * @returns {Promise} { message }
   */
  resendVerificationEmail: (email) =>
    api.apiFetch("/api/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise} { message }
   */
  forgotPassword: (email) =>
    api.apiFetch("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  /**
   * Reset password with token
   * @param {Object} data - { token, password }
   * @returns {Promise} { message }
   */
  resetPassword: (data) =>
    api.apiFetch("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /**
   * Change password for authenticated user
   * The old session ends, so the new access token is kept.
   * @param {Object} data - { currentPassword, newPassword }
   * @returns {Promise} { message, accessToken }
   */
  changePassword: async (data) => {
    const response = await api.apiFetch("/api/auth/change-password", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    if (response.accessToken) api.setAccessToken(response.accessToken);
    return response;
  },

  /**
   * Edit profile fields for logged in user
   * @param {Object} data - { fullName?, phoneNumber?, region?, bio? }
   * @returns {Promise} { message, user }
   */
  editProfile: (data) =>
    api.apiFetch("/api/auth/edit-profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  /**
   * Upload profile photo for authenticated user
   * @param {File} file
   * @returns {Promise} { message, user }
   */
  uploadProfilePhoto: (file) => {
    const formData = new FormData();
    formData.append("photo", file);

    return api.apiFetch("/api/auth/profile-photo", {
      method: "POST",
      body: formData,
    });
  },

  /**
   * Delete profile photo for authenticated user
   * @returns {Promise} { message, user }
   */
  deleteProfilePhoto: () =>
    api.apiFetch("/api/auth/profile-photo", {
      method: "DELETE",
    }),

  /**
   * Request email change verification
   * @param {Object} data - { newEmail, password }
   * @returns {Promise} { message }
   */
  requestEmailChange: (data) =>
    api.apiFetch("/api/auth/request-email-change", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /**
   * Confirm email change with token from email link
   * @param {Object} data - { token, newEmail }
   * @returns {Promise} { message }
   */
  confirmEmailChange: (data) =>
    api.apiFetch("/api/auth/confirm-email-change", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /**
   * Delete currently authenticated account
   * @param {Object} data - { password }
   * @returns {Promise} { message }
   */
  deleteAccount: (data) =>
    api.apiFetch("/api/auth/delete-account", {
      method: "DELETE",
      body: JSON.stringify(data),
    }),

  /**
   * Fetch the full profile of the currently authenticated user.
   * Called once after a successful token refresh to re-hydrate state
   * after a page reload.
   * @returns {Promise} { user }
   */
  getMe: () =>
    api.apiFetch("/api/auth/me", {
      method: "GET",
    }),

  /**
   * Resubmit KYC documents for farmers
   * @param {FormData} payload - FormData containing nationalId, farmRegistration, and businessCertificate
   * @returns {Promise} { message, user })
  */
  resubmitKYC: (payload) =>
    api.apiFetch("/api/auth/resubmit-kyc", {
      method: "POST",
      body: payload,
    }),
};

export default authService;
