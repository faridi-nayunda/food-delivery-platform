"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import { MapMarkerData } from "@/data/types";
import { MapPopup } from "./map-popup";

const DAR_CENTER: [number, number] = [-6.7924, 39.2083];

const markerColors: Record<string, string> = {
  garage: "#D4821A",
  station: "#22C55E",
  ev: "#3B82F6",
  sos: "#EF4444",
  parking: "#8B5CF6",
  mechanic: "#E09B3A",
};

function InvalidateOnResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    if (map.getContainer()) {
      observer.observe(map.getContainer());
    }
    return () => observer.disconnect();
  }, [map]);
  return null;
}

function createIcon(type: string) {
  const color = markerColors[type] || "#D4821A";
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      background: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
}

interface ServiceMapProps {
  markers: MapMarkerData[];
  onMarkerClick?: (marker: MapMarkerData) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export function ServiceMap({
  markers,
  onMarkerClick,
  center = DAR_CENTER,
  zoom = 13,
  className = "",
}: ServiceMapProps) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={true}
      className={`h-full w-full rounded-xl ${className}`}
      style={{ minHeight: "400px" }}
    >
      <InvalidateOnResize />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={[marker.coordinates.lat, marker.coordinates.lng]}
          icon={createIcon(marker.type)}
          eventHandlers={{
            click: () => onMarkerClick?.(marker),
          }}
        >
          <Popup>
            <MapPopup marker={marker} />
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
