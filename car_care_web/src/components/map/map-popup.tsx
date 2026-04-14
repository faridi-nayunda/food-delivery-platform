import { Star, Phone, Clock } from "lucide-react";
import { MapMarkerData } from "@/data/types";

const typeLabels: Record<string, string> = {
  garage: "Gereji",
  station: "Kituo cha Mafuta",
  mechanic: "Fundi",
  parking: "Parking",
  sos: "Dharura",
};

interface MapPopupProps {
  marker: MapMarkerData;
}

export function MapPopup({ marker }: MapPopupProps) {
  return (
    <div className="min-w-[200px] font-body">
      <h3 className="font-heading text-sm font-bold text-brown-900">
        {marker.name}
      </h3>
      <span className="mt-0.5 inline-block rounded-full bg-gold-100 px-2 py-0.5 text-xs font-medium text-gold-500">
        {typeLabels[marker.type] || marker.type}
      </span>

      {marker.subtitle && (
        <p className="mt-1 text-xs text-brown-600">{marker.subtitle}</p>
      )}

      <div className="mt-2 flex flex-col gap-1">
        {marker.rating && (
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-gold-400 text-gold-400" />
            <span className="text-xs font-medium text-brown-800">
              {marker.rating}
            </span>
          </div>
        )}

        {marker.distance && (
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-brown-500" />
            <span className="text-xs text-brown-600">{marker.distance}</span>
          </div>
        )}

        {marker.isOpen !== undefined && (
          <span
            className={`text-xs font-medium ${
              marker.isOpen ? "text-success" : "text-error"
            }`}
          >
            {marker.isOpen ? "Wazi" : "Imefungwa"}
          </span>
        )}
      </div>

      {marker.phone && (
        <a
          href={`tel:${marker.phone}`}
          className="mt-2 flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-gold-400"
        >
          <Phone className="h-3 w-3" />
          Piga Simu
        </a>
      )}
    </div>
  );
}
