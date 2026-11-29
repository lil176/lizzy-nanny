import { r as __toESM } from "../_runtime.mjs";
import { a as clearSession, c as login, l as register, s as getCurrentUser } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-DKLIx__y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AuthContext = (0, import_react.createContext)(null);
function AuthProvider({ children }) {
	const [user, setUser] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		getCurrentUser().then(setUser).finally(() => setLoading(false));
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		user,
		loading,
		login: async (payload) => {
			const nextUser = await login(payload);
			setUser(nextUser);
			return nextUser;
		},
		register: async (payload) => {
			const nextUser = await register(payload);
			setUser(nextUser);
			return nextUser;
		},
		logout: () => {
			clearSession();
			setUser(null);
		}
	}), [loading, user]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value,
		children
	});
}
function useAuth() {
	const value = (0, import_react.useContext)(AuthContext);
	if (!value) throw new Error("useAuth must be used within AuthProvider.");
	return value;
}
//#endregion
export { useAuth as n, AuthProvider as t };
