//#region node_modules/.nitro/vite/services/ssr/assets/api-Dbp-lAMy.js
var API_BASE_URL = "http://127.0.0.1:8000".replace(/\/$/, "");
var ACCESS_KEY = "nanny-go-access";
var REFRESH_KEY = "nanny-go-refresh";
function sessionStore() {
	return typeof window === "undefined" ? null : window.sessionStorage;
}
var ApiError = class extends Error {
	status;
	data;
	constructor(status, data) {
		super(readApiError(data));
		this.status = status;
		this.data = data;
	}
};
function readApiError(data) {
	if (!data || typeof data !== "object") return "Something went wrong. Please try again.";
	const record = data;
	if (typeof record.detail === "string") return record.detail;
	for (const value of Object.values(record)) {
		if (Array.isArray(value) && typeof value[0] === "string") return value[0];
		if (typeof value === "string") return value;
	}
	return "Please check the form and try again.";
}
function apiErrorMessage(error, fallback) {
	return error instanceof ApiError ? error.message : fallback;
}
function clearSession() {
	sessionStore()?.removeItem(ACCESS_KEY);
	sessionStore()?.removeItem(REFRESH_KEY);
}
function saveSession(tokens) {
	sessionStore()?.setItem(ACCESS_KEY, tokens.access);
	sessionStore()?.setItem(REFRESH_KEY, tokens.refresh);
}
async function parseResponse(response) {
	const data = await response.json().catch(() => null);
	if (!response.ok) throw new ApiError(response.status, data);
	return data;
}
var refreshPromise = null;
async function refreshAccessToken() {
	const refresh = sessionStore()?.getItem(REFRESH_KEY);
	if (!refresh) throw new ApiError(401, { detail: "Your session has expired." });
	if (!refreshPromise) refreshPromise = fetch(`${API_BASE_URL}/api/auth/refresh/`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ refresh })
	}).then(parseResponse).then((data) => {
		sessionStore()?.setItem(ACCESS_KEY, data.access);
		return data.access;
	}).finally(() => {
		refreshPromise = null;
	});
	return refreshPromise;
}
async function authenticatedResponse(path, init = {}, retry = true) {
	const headers = new Headers(init.headers);
	if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
	const access = sessionStore()?.getItem(ACCESS_KEY);
	if (access) headers.set("Authorization", `Bearer ${access}`);
	const response = await fetch(`${API_BASE_URL}${path}`, {
		cache: "no-store",
		...init,
		headers
	});
	if (response.status === 401 && retry && sessionStore()?.getItem(REFRESH_KEY)) try {
		const nextAccess = await refreshAccessToken();
		headers.set("Authorization", `Bearer ${nextAccess}`);
		return authenticatedResponse(path, {
			...init,
			headers
		}, false);
	} catch (error) {
		clearSession();
		throw error;
	}
	return response;
}
async function apiRequest(path, init = {}, retry = true) {
	return await parseResponse(await authenticatedResponse(path, init, retry));
}
async function apiBlobRequest(path) {
	const response = await authenticatedResponse(path);
	if (!response.ok) {
		const data = await response.json().catch(() => null);
		throw new ApiError(response.status, data);
	}
	return response.blob();
}
async function login(payload) {
	const result = await apiRequest("/api/auth/login/", {
		method: "POST",
		body: JSON.stringify(payload)
	});
	saveSession(result);
	return result.user;
}
async function register(payload) {
	await apiRequest("/api/auth/register/", {
		method: "POST",
		body: JSON.stringify(payload)
	});
	return login({
		email: payload.email,
		password: payload.password
	});
}
function requestPasswordReset(email) {
	return apiRequest("/api/auth/password-reset/", {
		method: "POST",
		body: JSON.stringify({ email })
	});
}
function confirmPasswordReset(payload) {
	return apiRequest("/api/auth/password-reset/confirm/", {
		method: "POST",
		body: JSON.stringify(payload)
	});
}
function getCurrentUser() {
	if (!sessionStore()?.getItem(REFRESH_KEY)) return Promise.resolve(null);
	return apiRequest("/api/auth/me/").catch((error) => {
		if (error instanceof ApiError && error.status === 401) return null;
		throw error;
	});
}
//#endregion
export { clearSession as a, login as c, apiRequest as i, register as l, apiBlobRequest as n, confirmPasswordReset as o, apiErrorMessage as r, getCurrentUser as s, ApiError as t, requestPasswordReset as u };
