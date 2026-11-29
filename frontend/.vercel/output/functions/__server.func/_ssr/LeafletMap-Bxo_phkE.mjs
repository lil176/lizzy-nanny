import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { k as LocateFixed } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LeafletMap-Bxo_phkE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PRIMARY = "oklch(0.52 0.22 285)";
var HIGHLIGHT = "oklch(0.62 0.2 320)";
var HOME = "oklch(0.68 0.16 155)";
function dropPin(color, symbol) {
	return `<div style="background:${color};color:white;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:grid;place-items:center;border:2px solid white;box-shadow:0 4px 12px rgba(0,0,0,.3)"><span style="transform:rotate(45deg);font-size:16px">${symbol}</span></div>`;
}
function markerIcon(L, marker) {
	if (marker.price != null) {
		const base = marker.kind === "parent" ? HOME : PRIMARY;
		const background = marker.selected ? HIGHLIGHT : base;
		return L.divIcon({
			className: "",
			html: `<div style="background:${background};color:white;font-family:Poppins,sans-serif;font-weight:700;font-size:13px;padding:5px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.3);border:2px solid white;transform:scale(${marker.selected ? 1.15 : 1})">$${Number(marker.price)}/hr</div>`,
			iconSize: [60, 28],
			iconAnchor: [30, 28],
			popupAnchor: [0, -28]
		});
	}
	return L.divIcon({
		className: "",
		html: marker.kind === "parent" ? dropPin(HOME, "🏠") : dropPin(PRIMARY, "🧑‍🍼"),
		iconSize: [34, 34],
		iconAnchor: [17, 40],
		popupAnchor: [0, -40]
	});
}
function textNode(text) {
	const element = document.createElement("span");
	element.textContent = text;
	return element;
}
function LeafletMap({ markers, center, zoom = 12, routeLine, className = "h-full w-full", onPick }) {
	const containerRef = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const pinsRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const routeRef = (0, import_react.useRef)(null);
	const fittedRef = (0, import_react.useRef)("");
	const [lib, setLib] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const frame = (0, import_react.useCallback)(() => {
		const map = mapRef.current;
		if (!map) return;
		if (markers.length > 1) map.fitBounds(markers.map((m) => [m.lat, m.lng]), {
			padding: [48, 48],
			maxZoom: 16
		});
		else map.setView(center, zoom);
	}, [
		markers,
		center,
		zoom
	]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const pins = pinsRef.current;
		import("../_libs/leaflet.mjs").then((n) => /* @__PURE__ */ __toESM(n.t())).then((module) => {
			if (cancelled || !containerRef.current) return;
			const L = module.default ?? module;
			const map = L.map(containerRef.current).setView(center, zoom);
			L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
				maxZoom: 19,
				attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors"
			}).addTo(map);
			L.control.scale({ imperial: false }).addTo(map);
			mapRef.current = map;
			setLib(() => L);
		}).catch(() => {
			if (!cancelled) setFailed(true);
		});
		return () => {
			cancelled = true;
			mapRef.current?.remove();
			mapRef.current = null;
			routeRef.current = null;
			pins.clear();
			fittedRef.current = "";
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!map || !onPick) return;
		const handle = (event) => {
			const point = event.latlng.wrap();
			onPick(point.lat, point.lng);
		};
		map.on("click", handle);
		return () => {
			map.off("click", handle);
		};
	}, [lib, onPick]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		const container = containerRef.current;
		if (!map || !container) return;
		const observer = new ResizeObserver(() => map.invalidateSize());
		observer.observe(container);
		return () => observer.disconnect();
	}, [lib]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!lib || !map) return;
		const pins = pinsRef.current;
		const seen = /* @__PURE__ */ new Set();
		markers.forEach((m, index) => {
			const key = `${index}:${m.kind}:${m.label}`;
			const look = `${m.price ?? ""}:${m.selected ?? false}`;
			seen.add(key);
			let pin = pins.get(key);
			if (!pin) {
				pin = {
					marker: lib.marker([m.lat, m.lng], {
						icon: markerIcon(lib, m),
						title: m.label,
						alt: m.label
					}).addTo(map),
					look
				};
				pins.set(key, pin);
			} else {
				pin.marker.setLatLng([m.lat, m.lng]);
				if (pin.look !== look) {
					pin.marker.setIcon(markerIcon(lib, m));
					pin.look = look;
				}
			}
			if (pin.onClick) pin.marker.off("click", pin.onClick);
			pin.onClick = m.onClick;
			if (m.onClick) pin.marker.unbindPopup().on("click", m.onClick);
			else if (!pin.marker.getPopup()) pin.marker.bindPopup(textNode(m.label), { autoPan: false });
		});
		pins.forEach((pin, key) => {
			if (seen.has(key)) return;
			pin.marker.remove();
			pins.delete(key);
		});
		if (routeLine && routeLine.length > 1) if (routeRef.current) routeRef.current.setLatLngs(routeLine);
		else routeRef.current = lib.polyline(routeLine, {
			color: PRIMARY,
			weight: 4,
			dashArray: "8 8"
		}).addTo(map);
		else {
			routeRef.current?.remove();
			routeRef.current = null;
		}
		const signature = [...seen].sort().join("|");
		if (signature !== fittedRef.current) {
			fittedRef.current = signature;
			frame();
		}
	}, [
		lib,
		markers,
		routeLine,
		frame
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative isolate ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: containerRef,
				className: "h-full w-full"
			}),
			!lib && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 grid place-items-center bg-muted text-sm text-muted-foreground",
				children: failed ? "The map could not be loaded." : "Loading map..."
			}),
			lib && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				size: "sm",
				variant: "secondary",
				className: "absolute right-3 top-3 z-[1000] shadow-soft",
				onClick: frame,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocateFixed, { className: "h-4 w-4" }), "Recenter"]
			})
		]
	});
}
//#endregion
export { LeafletMap as t };
