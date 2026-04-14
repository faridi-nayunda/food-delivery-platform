import Image from "next/image";
import { Fuel, Gauge, Settings } from "lucide-react";
import { Vehicle } from "@/data/types";
import { Badge } from "@/components/ui/badge";

const conditionConfig: Record<string, { label: string; variant: "success" | "info" | "warning" }> = {
  excellent: { label: "Nzuri Sana", variant: "success" },
  good: { label: "Nzuri", variant: "info" },
  fair: { label: "Wastani", variant: "warning" },
};

interface VehicleCardProps {
  vehicle: Vehicle;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const condition = conditionConfig[vehicle.condition];

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift">
      <div className="relative h-40 overflow-hidden">
        <Image
          src={vehicle.image}
          alt={`${vehicle.make} ${vehicle.model}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 25vw"
        />
        <div className="absolute right-2 top-2">
          <Badge variant={condition.variant}>{condition.label}</Badge>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-heading text-sm font-bold text-brown-900">
          {vehicle.make} {vehicle.model}
        </h3>
        <p className="text-xs text-brown-500">{vehicle.year}</p>
        <p className="mt-1 text-lg font-bold text-gold-500">{vehicle.price}</p>

        <div className="mt-3 flex gap-3 text-xs text-brown-600">
          <span className="flex items-center gap-1">
            <Gauge className="h-3 w-3" />
            {vehicle.mileage}
          </span>
          <span className="flex items-center gap-1">
            <Fuel className="h-3 w-3" />
            {vehicle.fuelType}
          </span>
          <span className="flex items-center gap-1">
            <Settings className="h-3 w-3" />
            {vehicle.transmission}
          </span>
        </div>
      </div>
    </div>
  );
}
