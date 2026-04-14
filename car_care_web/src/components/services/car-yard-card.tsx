import Image from "next/image";
import { MapPin, Phone, Car } from "lucide-react";
import { CarYard } from "@/data/types";
import { RatingStars } from "@/components/ui/rating-stars";

interface CarYardCardProps {
  yard: CarYard;
}

export function CarYardCard({ yard }: CarYardCardProps) {
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift">
      <div className="relative h-44 overflow-hidden">
        <Image
          src={yard.image}
          alt={yard.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brown-900/80 to-transparent p-4">
          <h3 className="font-heading text-base font-bold text-white">
            {yard.name}
          </h3>
          <div className="mt-1 flex items-center gap-1 text-xs text-white/80">
            <MapPin className="h-3 w-3" />
            {yard.address}
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <RatingStars rating={yard.rating} />
          <div className="flex items-center gap-1 text-sm font-semibold text-gold-500">
            <Car className="h-4 w-4" />
            {yard.stockCount} magari
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1">
          {yard.brands.slice(0, 4).map((b) => (
            <span
              key={b}
              className="rounded-full bg-offWhite px-2 py-0.5 text-xs text-brown-600"
            >
              {b}
            </span>
          ))}
          {yard.brands.length > 4 && (
            <span className="rounded-full bg-offWhite px-2 py-0.5 text-xs text-brown-500">
              +{yard.brands.length - 4}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-offWhite pt-3">
          <span className="text-sm font-bold text-brown-900">
            {yard.priceRange}
          </span>
          <a
            href={`tel:${yard.phone}`}
            className="flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-gold-400"
          >
            <Phone className="h-3 w-3" />
            Piga Simu
          </a>
        </div>
      </div>
    </div>
  );
}
