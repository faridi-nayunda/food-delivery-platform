import Image from "next/image";
import { MapPin, Phone, Home, Briefcase } from "lucide-react";
import { Mechanic } from "@/data/types";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";

interface MechanicCardProps {
  mechanic: Mechanic;
}

export function MechanicCard({ mechanic }: MechanicCardProps) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift">
      <div className="flex gap-4">
        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-full">
          <Image
            src={mechanic.image}
            alt={mechanic.name}
            fill
            className="object-cover"
            sizes="64px"
          />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-heading text-base font-bold text-brown-900">
                {mechanic.name}
              </h3>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-brown-600">
                <Briefcase className="h-3 w-3" />
                {mechanic.experience}
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                mechanic.isAvailable
                  ? "bg-success/10 text-success"
                  : "bg-brown-500/10 text-brown-600"
              }`}
            >
              {mechanic.isAvailable ? "Yupo" : "Hayupo"}
            </span>
          </div>
        </div>
      </div>

      <RatingStars
        rating={mechanic.rating}
        reviewCount={mechanic.reviewCount}
        className="mt-3"
      />

      <div className="mt-3 flex flex-wrap gap-1.5">
        {mechanic.specialties.map((s) => (
          <Badge key={s} variant="gold">
            {s}
          </Badge>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {mechanic.brands.map((b) => (
          <span
            key={b}
            className="rounded-full bg-offWhite px-2 py-0.5 text-xs text-brown-600"
          >
            {b}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-offWhite pt-3">
        <div className="flex items-center gap-3 text-xs text-brown-600">
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {mechanic.location}
          </span>
          {mechanic.homeVisit && (
            <Badge variant="info" icon={<Home className="h-3 w-3" />}>
              Anakuja Nyumbani
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gold-500">
            {mechanic.hourlyRate}
          </span>
          <a
            href={`tel:${mechanic.phone}`}
            className="flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-gold-400"
          >
            <Phone className="h-3 w-3" />
            Piga
          </a>
        </div>
      </div>
    </div>
  );
}
