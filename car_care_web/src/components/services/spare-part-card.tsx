import Image from "next/image";
import { Package, Store } from "lucide-react";
import { SparePart } from "@/data/types";
import { Badge } from "@/components/ui/badge";

const conditionLabels: Record<string, { label: string; variant: "success" | "warning" | "info" }> = {
  new: { label: "Mpya", variant: "success" },
  used: { label: "Imetumika", variant: "warning" },
  refurbished: { label: "Imefanyiwa Kazi", variant: "info" },
};

interface SparePartCardProps {
  part: SparePart;
}

export function SparePartCard({ part }: SparePartCardProps) {
  const condition = conditionLabels[part.condition];

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift">
      <div className="relative h-36 overflow-hidden">
        <Image
          src={part.image}
          alt={part.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 25vw"
        />
        <div className="absolute left-2 top-2">
          <Badge variant="brown">{part.category}</Badge>
        </div>
        <div className="absolute right-2 top-2">
          <Badge variant={condition.variant}>{condition.label}</Badge>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-heading text-sm font-bold text-brown-900">
          {part.name}
        </h3>
        <p className="mt-1 text-lg font-bold text-gold-500">{part.price}</p>

        <div className="mt-2 flex flex-wrap gap-1">
          {part.compatibleCars.slice(0, 3).map((car) => (
            <span
              key={car}
              className="rounded-full bg-offWhite px-2 py-0.5 text-xs text-brown-600"
            >
              {car}
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-offWhite pt-3 text-xs">
          <span className="flex items-center gap-1 text-brown-600">
            <Store className="h-3 w-3" />
            {part.dealer}
          </span>
          <span
            className={`flex items-center gap-1 font-medium ${
              part.inStock ? "text-success" : "text-error"
            }`}
          >
            <Package className="h-3 w-3" />
            {part.inStock ? "Ipo" : "Imeisha"}
          </span>
        </div>
      </div>
    </div>
  );
}
