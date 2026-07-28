import { useEffect, useRef } from "react";
import L from "leaflet";

export interface MapMarker {
  lat: number;
  lng: number;
  label: string;
  kind: "nanny" | "parent";
  price?: number;
  selected?: boolean;
  onClick?: () => void;
}

function pricePin(price: number, selected = false) {
  const bg = selected ? "oklch(0.62 0.2 320)" : "oklch(0.52 0.22 285)";
  return L.divIcon({
    className: "",
    html: `<div style="background:${bg};color:white;font-family:Poppins,sans-serif;font-weight:700;font-size:13px;padding:5px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.3);border:2px solid white;transform:scale(${selected ? 1.15 : 1})">$${price}/hr</div>`,
    iconSize: [60, 28],
    iconAnchor: [30, 28],
  });
}

// Fix default marker icon paths (Leaflet + bundlers).
const nannyIcon = L.divIcon({
  className: "",
  html: `<div style="background:oklch(0.52 0.22 285);color:white;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:grid;place-items:center;box-shadow:0 4px 12px rgba(0,0,0,.3)"><span style="transform:rotate(45deg);font-size:16px">🧑‍🍼</span></div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
});
const parentIcon = L.divIcon({
  className: "",
  html: `<div style="background:oklch(0.68 0.16 155);color:white;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:grid;place-items:center;box-shadow:0 4px 12px rgba(0,0,0,.3)"><span style="transform:rotate(45deg);font-size:16px">🏠</span></div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
});

export function LeafletMap({
  markers,
  center,
  zoom = 12,
  routeLine,
  className = "h-full w-full",
}: {
  markers: MapMarker[];
  center: [number, number];
  zoom?: number;
  routeLine?: [number, number][];
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: true, attributionControl: false }).setView(
      center,
      zoom,
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    markers.forEach((m) => {
      const icon =
        m.kind === "parent"
          ? parentIcon
          : m.price != null
            ? pricePin(m.price, m.selected)
            : nannyIcon;
      const marker = L.marker([m.lat, m.lng], { icon }).addTo(layer);
      if (m.onClick) marker.on("click", m.onClick);
      else marker.bindPopup(m.label);
    });

    if (routeLine && routeLine.length > 1) {
      L.polyline(routeLine, { color: "oklch(0.52 0.22 285)", weight: 4, dashArray: "8 8" }).addTo(layer);
    }

    map.setView(center, zoom);
  }, [markers, center, zoom, routeLine]);

  return <div ref={containerRef} className={className} />;
}
