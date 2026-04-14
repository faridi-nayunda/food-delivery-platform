import Image from "next/image";
import { MapPin, Clock, Phone } from "lucide-react";
import { Garage } from "@/data/types";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";

const typeLabels: Record<string, string> = {
  general: "Kawaida",
  specialist: "Mtaalamu",
  bodywork: "Body Work",
  electrical: "Umeme",
  tyres: "Matairi",
};

interface GarageCardProps {
  garage: Garage;
  variant?: "grid" | "list";
}

export function GarageCard({ garage, variant = "grid" }: GarageCardProps) {
  if (variant === "list") {
    return (
      <div className="flex gap-4 rounded-xl bg-white p-4 shadow-card-default transition-all duration-300 hover:-translate-y-0.5 hover:shadow-hover-lift">
        <div className="relative h-24 w-32 flex-shrink-0 overflow-hidden rounded-lg">
          <Image
            src={garage.image}
            alt={garage.name}
            fill
            className="object-cover"
            sizes="128px"
          />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-heading text-sm font-bold text-brown-900">
                {garage.name}
              </h3>
              <Badge variant="gold" className="mt-1">
                {typeLabels[garage.type]}
              </Badge>
            </div>
            <span
              className={`text-xs font-semibold ${
                garage.isOpen ? "text-success" : "text-error"
              }`}
            >
              {garage.isOpen ? "Wazi" : "Imefungwa"}
            </span>
          </div>
          <RatingStars
            rating={garage.rating}
            reviewCount={garage.reviewCount}
            className="mt-2"
          />
          <div className="mt-2 flex items-center gap-3 text-xs text-brown-600">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {garage.distance}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {garage.openHours}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift">
      <div className="relative h-40 overflow-hidden">
        <Image
          src={garage.image}
          alt={garage.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute right-2 top-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              garage.isOpen
                ? "bg-success/90 text-white"
                : "bg-error/90 text-white"
            }`}
          >
            {garage.isOpen ? "Wazi" : "Imefungwa"}
          </span>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <h3 className="font-heading text-sm font-bold text-brown-900">
            {garage.name}
          </h3>
          <Badge variant="gold">{typeLabels[garage.type]}</Badge>
        </div>
        <RatingStars
          rating={garage.rating}
          reviewCount={garage.reviewCount}
          className="mt-2"
        />
        <div className="mt-3 flex flex-wrap gap-1">
          {garage.specialties.slice(0, 3).map((s) => (
            <span
              key={s}
              className="rounded-full bg-offWhite px-2 py-0.5 text-xs text-brown-600"
            >
              {s}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-offWhite pt-3">
          <span className="flex items-center gap-1 text-xs text-brown-600">
            <MapPin className="h-3 w-3" />
            {garage.distance}
          </span>
          <a
            href={`tel:${garage.phone}`}
            className="flex items-center gap-1 rounded-full bg-gold-500/10 px-3 py-1 text-xs font-medium text-gold-500 transition-colors hover:bg-gold-500 hover:text-white"
          >
            <Phone className="h-3 w-3" />
            Piga
          </a>
        </div>
      </div>
    </div>
  );
}
