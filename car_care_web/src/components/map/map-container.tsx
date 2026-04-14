"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { MapMarkerData } from "@/data/types";

const ServiceMap = dynamic(
  () => import("./service-map").then((mod) => mod.ServiceMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[400px] w-full items-center justify-center rounded-xl bg-offWhite">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
          <p className="text-sm text-brown-500">Inapakia ramani...</p>
        </div>
      </div>
    ),
  }
);

interface MapContainerWrapperProps {
  markers: MapMarkerData[];
  onMarkerClick?: (marker: MapMarkerData) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export function MapContainerWrapper({
  markers,
  onMarkerClick,
  center,
  zoom,
  className,
}: MapContainerWrapperProps) {
  return (
    <ServiceMap
      markers={markers}
      onMarkerClick={onMarkerClick}
      center={center}
      zoom={zoom}
      className={className}
    />
  );
}
