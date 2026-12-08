import { getAccessToken, setAccessToken, clearAccessToken } from "./tokenStore";

const API_BASE_URL = import.meta.env.VITE_API_URL;
const DEFAULT_TIMEOUT_MS = 20000;

/** The server answered, but not with what the caller asked for. */
export class ApiError extends Error {
  constructor(message, status, data = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const readJsonBody = async (response) => {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    if (response.ok) {
      throw new ApiError("Unexpected response from the server.", response.status);
    }
    return {};
  }
};

const refreshAccessToken = async (timeoutMs) => {
  const refreshResponse = await fetchWithTimeout(
    `${API_BASE_URL}/api/auth/refresh`,
    { method: "POST", credentials: "include" },
    timeoutMs,
  );
  if (!refreshResponse.ok) return false;
  const data = await refreshResponse.json();
  setAccessToken(data.accessToken);
  return true;
};

const endSession = () => {
  clearAccessToken();
  window.dispatchEvent(new CustomEvent("auth:unauthorized"));
  return new ApiError("Session expired. Please log in again.", 401);
};

const getHeaders = (isFormData = false) => {
  const headers = {};
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

const fetchWithTimeout = async (url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

const apiFetch = async (endpoint, options = {}) => {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, ...requestOptions } = options;
  const url = `${API_BASE_URL}${endpoint}`;
  const isFormData = requestOptions.body instanceof FormData;

  const response = await fetchWithTimeout(
    url,
    {
      ...requestOptions,
      headers: {
        ...getHeaders(isFormData),
        ...requestOptions.headers,
      },
      credentials: "include", // Include cookies for httpOnly refresh token
    },
    timeoutMs,
  );

  const isAuthEndpoint = endpoint.startsWith("/api/auth/");

  if (response.status === 401 && !isAuthEndpoint) {
    // A network failure here propagates: the session may still be valid.
    const refreshed = await refreshAccessToken(timeoutMs);
    if (!refreshed) throw endSession();
    return apiFetch(endpoint, { ...requestOptions, timeoutMs });
  }

  const data = await readJsonBody(response);

  if (!response.ok) {
    throw new ApiError(data.message || "API request failed", response.status, data);
  }

  return data;
};

export default {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
  API_BASE_URL,
  apiFetch,
};
