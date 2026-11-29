import { useCallback, useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import "leaflet/dist/leaflet.css";

export interface MapMarker {
  lat: number;
  lng: number;
  label: string;
  kind: "nanny" | "parent";
  price?: number;
  selected?: boolean;
  onClick?: () => void;
}

type LeafletLib = typeof Leaflet;
type Pin = { marker: Leaflet.Marker; look: string; onClick?: () => void };

const PRIMARY = "oklch(0.52 0.22 285)";
const HIGHLIGHT = "oklch(0.62 0.2 320)";
const HOME = "oklch(0.68 0.16 155)";

function dropPin(color: string, symbol: string) {
  return `<div style="background:${color};color:white;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:grid;place-items:center;border:2px solid white;box-shadow:0 4px 12px rgba(0,0,0,.3)"><span style="transform:rotate(45deg);font-size:16px">${symbol}</span></div>`;
}

function markerIcon(L: LeafletLib, marker: MapMarker) {
  if (marker.price != null) {
    const base = marker.kind === "parent" ? HOME : PRIMARY;
    const background = marker.selected ? HIGHLIGHT : base;
    return L.divIcon({
      className: "",
      html: `<div style="background:${background};color:white;font-family:Poppins,sans-serif;font-weight:700;font-size:13px;padding:5px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.3);border:2px solid white;transform:scale(${marker.selected ? 1.15 : 1})">$${Number(marker.price)}/hr</div>`,
      iconSize: [60, 28],
      iconAnchor: [30, 28],
      popupAnchor: [0, -28],
    });
  }

  return L.divIcon({
    className: "",
    html: marker.kind === "parent" ? dropPin(HOME, "🏠") : dropPin(PRIMARY, "🧑‍🍼"),
    iconSize: [34, 34],
    iconAnchor: [17, 40],
    popupAnchor: [0, -40],
  });
}

// Leaflet renders string popups as HTML, so labels (which contain user names) go in as text.
function textNode(text: string) {
  const element = document.createElement("span");
  element.textContent = text;
  return element;
}

export function LeafletMap({
  markers,
  center,
  zoom = 12,
  routeLine,
  className = "h-full w-full",
  onPick,
}: {
  markers: MapMarker[];
  center: [number, number];
  zoom?: number;
  routeLine?: [number, number][];
  className?: string;
  onPick?: (latitude: number, longitude: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const pinsRef = useRef(new Map<string, Pin>());
  const routeRef = useRef<Leaflet.Polyline | null>(null);
  const fittedRef = useRef("");
  const [lib, setLib] = useState<LeafletLib | null>(null);
  const [failed, setFailed] = useState(false);

  // Frames every marker, or falls back to the requested center when there is only one point.
  const frame = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (markers.length > 1) {
      map.fitBounds(
        markers.map((m) => [m.lat, m.lng] as [number, number]),
        { padding: [48, 48], maxZoom: 16 },
      );
    } else {
      map.setView(center, zoom);
    }
  }, [markers, center, zoom]);

  // Leaflet touches `window` as soon as it loads, so it is only imported in the browser.
  useEffect(() => {
    let cancelled = false;
    const pins = pinsRef.current;

    import("leaflet")
      .then((module) => {
        if (cancelled || !containerRef.current) return;
        const L = ((module as { default?: LeafletLib }).default ?? module) as LeafletLib;
        const map = L.map(containerRef.current).setView(center, zoom);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        L.control.scale({ imperial: false }).addTo(map);
        mapRef.current = map;
        setLib(() => L);
      })
      .catch(() => {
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
    // The map is created once; later prop changes are applied by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !onPick) return;
    const handle = (event: Leaflet.LeafletMouseEvent) => {
      const point = event.latlng.wrap();
      onPick(point.lat, point.lng);
    };
    map.on("click", handle);
    return () => {
      map.off("click", handle);
    };
  }, [lib, onPick]);

  useEffect(() => {
    const map = mapRef.current;
    const container = containerRef.current;
    if (!map || !container) return;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [lib]);

  useEffect(() => {
    const map = mapRef.current;
    if (!lib || !map) return;
    const pins = pinsRef.current;
    const seen = new Set<string>();

    // Move existing pins instead of redrawing them, so an open popup survives a position update.
    markers.forEach((m, index) => {
      const key = `${index}:${m.kind}:${m.label}`;
      const look = `${m.price ?? ""}:${m.selected ?? false}`;
      seen.add(key);
      let pin = pins.get(key);

      if (!pin) {
        const marker = lib
          .marker([m.lat, m.lng], { icon: markerIcon(lib, m), title: m.label, alt: m.label })
          .addTo(map);
        pin = { marker, look };
        pins.set(key, pin);
      } else {
        pin.marker.setLatLng([m.lat, m.lng]);
        if (pin.look !== look) {
          pin.marker.setIcon(markerIcon(lib, m));
          pin.look = look;
        }
      }

      // Remove only our own handler: a blanket off("click") would also unhook Leaflet's popup.
      if (pin.onClick) pin.marker.off("click", pin.onClick);
      pin.onClick = m.onClick;
      if (m.onClick) pin.marker.unbindPopup().on("click", m.onClick);
      // Rebinding a popup closes it, so bind only when the pin does not have one yet.
      else if (!pin.marker.getPopup()) pin.marker.bindPopup(textNode(m.label), { autoPan: false });
    });

    pins.forEach((pin, key) => {
      if (seen.has(key)) return;
      pin.marker.remove();
      pins.delete(key);
    });

    if (routeLine && routeLine.length > 1) {
      if (routeRef.current) routeRef.current.setLatLngs(routeLine);
      else
        routeRef.current = lib
          .polyline(routeLine, { color: PRIMARY, weight: 4, dashArray: "8 8" })
          .addTo(map);
    } else {
      routeRef.current?.remove();
      routeRef.current = null;
    }

    // Re-frame only when the set of pins changes, so the visitor's own pan and zoom are kept.
    const signature = [...seen].sort().join("|");
    if (signature !== fittedRef.current) {
      fittedRef.current = signature;
      frame();
    }
  }, [lib, markers, routeLine, frame]);

  return (
    <div className={`relative isolate ${className}`}>
      <div ref={containerRef} className="h-full w-full" />
      {!lib && (
        <div className="absolute inset-0 grid place-items-center bg-muted text-sm text-muted-foreground">
          {failed ? "The map could not be loaded." : "Loading map..."}
        </div>
      )}
      {lib && (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="absolute right-3 top-3 z-[1000] shadow-soft"
          onClick={frame}
        >
          <LocateFixed className="h-4 w-4" />
          Recenter
        </Button>
      )}
    </div>
  );
}
