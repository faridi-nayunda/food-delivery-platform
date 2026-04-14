import Image from "next/image";
import { MapPin, Fuel, Zap, Flame } from "lucide-react";
import { FuelStation } from "@/data/types";
import { Badge } from "@/components/ui/badge";

const typeConfig: Record<string, { label: string; icon: React.ReactNode; variant: "gold" | "success" | "info" }> = {
  petrol: { label: "Petroli", icon: <Fuel className="h-3 w-3" />, variant: "gold" },
  cng: { label: "CNG", icon: <Flame className="h-3 w-3" />, variant: "success" },
  ev: { label: "EV Charge", icon: <Zap className="h-3 w-3" />, variant: "info" },
};

interface StationCardProps {
  station: FuelStation;
}

export function StationCard({ station }: StationCardProps) {
  const config = typeConfig[station.type];

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift">
      <div className="relative h-36 overflow-hidden">
        <Image
          src={station.image}
          alt={station.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute right-2 top-2">
          <Badge variant={config.variant} icon={config.icon}>
            {config.label}
          </Badge>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-heading text-sm font-bold text-brown-900">
          {station.name}
        </h3>
        <div className="mt-2 flex items-center gap-1 text-xs text-brown-600">
          <MapPin className="h-3 w-3" />
          {station.distance}
        </div>
        {station.pricePerLitre && (
          <p className="mt-1 text-sm font-semibold text-gold-500">
            {station.pricePerLitre}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1">
          {station.services.map((s) => (
            <span
              key={s}
              className="rounded-full bg-offWhite px-2 py-0.5 text-xs text-brown-600"
            >
              {s}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-offWhite pt-3 text-xs">
          <span
            className={`font-semibold ${
              station.isOpen ? "text-success" : "text-error"
            }`}
          >
            {station.isOpen ? "Wazi" : "Imefungwa"}
          </span>
          <span className="text-brown-500">{station.address}</span>
        </div>
      </div>
    </div>
  );
}
