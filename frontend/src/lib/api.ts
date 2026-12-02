export type UserRole = "parent" | "nanny" | "admin";

export interface CurrentUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  role: UserRole;
  is_verified: boolean;
  is_active: boolean;
  is_staff: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  password_confirmation: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
  role: "parent" | "nanny";
}

interface LoginResponse {
  access: string;
  refresh: string;
  user: CurrentUser;
}

// Production serves the API from the same domain, so the base URL is empty there.
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? "http://127.0.0.1:8000" : "")
).replace(/\/$/, "");
const ACCESS_KEY = "nanny-go-access";
const REFRESH_KEY = "nanny-go-refresh";

function sessionStore() {
  return typeof window === "undefined" ? null : window.sessionStorage;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public data: unknown,
  ) {
    super(readApiError(data));
  }
}

export function readApiError(data: unknown): string {
  if (!data || typeof data !== "object") return "Something went wrong. Please try again.";
  const record = data as Record<string, unknown>;
  if (typeof record.detail === "string") return record.detail;
  for (const value of Object.values(record)) {
    if (Array.isArray(value) && typeof value[0] === "string") return value[0];
    if (typeof value === "string") return value;
  }
  return "Please check the form and try again.";
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function clearSession() {
  sessionStore()?.removeItem(ACCESS_KEY);
  sessionStore()?.removeItem(REFRESH_KEY);
}

function saveSession(tokens: Pick<LoginResponse, "access" | "refresh">) {
  sessionStore()?.setItem(ACCESS_KEY, tokens.access);
  sessionStore()?.setItem(REFRESH_KEY, tokens.refresh);
}

async function parseResponse(response: Response) {
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data);
  return data;
}

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken() {
  const refresh = sessionStore()?.getItem(REFRESH_KEY);
  if (!refresh) throw new ApiError(401, { detail: "Your session has expired." });
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/api/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    })
      .then(parseResponse)
      .then((data: { access: string }) => {
        sessionStore()?.setItem(ACCESS_KEY, data.access);
        return data.access;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function authenticatedResponse(path: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const access = sessionStore()?.getItem(ACCESS_KEY);
  if (access) headers.set("Authorization", `Bearer ${access}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store", ...init, headers });
  if (response.status === 401 && retry && sessionStore()?.getItem(REFRESH_KEY)) {
    try {
      const nextAccess = await refreshAccessToken();
      headers.set("Authorization", `Bearer ${nextAccess}`);
      return authenticatedResponse(path, { ...init, headers }, false);
    } catch (error) {
      clearSession();
      throw error;
    }
  }
  return response;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const response = await authenticatedResponse(path, init, retry);
  return (await parseResponse(response)) as T;
}

export interface BioDraft {
  draft: string;
  ai_generated: boolean;
}

/** Ask the backend for an AI-drafted bio. Nothing is saved server-side. */
export function requestBioDraft() {
  return apiRequest<BioDraft>("/api/profiles/me/bio-draft/", { method: "POST" });
}

export async function apiBlobRequest(path: string): Promise<Blob> {
  const response = await authenticatedResponse(path);
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, data);
  }
  return response.blob();
}

export async function login(payload: LoginPayload) {
  const result = await apiRequest<LoginResponse>("/api/auth/login/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  saveSession(result);
  return result.user;
}

export async function register(payload: RegisterPayload) {
  await apiRequest<CurrentUser>("/api/auth/register/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return login({ email: payload.email, password: payload.password });
}

export function requestPasswordReset(email: string) {
  return apiRequest<{ detail: string }>("/api/auth/password-reset/", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function confirmPasswordReset(payload: {
  uid: string;
  token: string;
  password: string;
  password_confirmation: string;
}) {
  return apiRequest<{ detail: string }>("/api/auth/password-reset/confirm/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getCurrentUser() {
  if (!sessionStore()?.getItem(REFRESH_KEY)) return Promise.resolve(null);
  return apiRequest<CurrentUser>("/api/auth/me/").catch((error) => {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  });
}
