import { Star } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  className?: string;
}

export function RatingStars({
  rating,
  reviewCount,
  size = "sm",
  className = "",
}: RatingStarsProps) {
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${iconSize} ${
            i < Math.floor(rating)
              ? "fill-gold-400 text-gold-400"
              : i < rating
                ? "fill-gold-400/50 text-gold-400"
                : "fill-brown-500/20 text-brown-500/20"
          }`}
        />
      ))}
      <span className="ml-1 text-sm font-medium text-brown-800">{rating}</span>
      {reviewCount !== undefined && (
        <span className="text-xs text-brown-500">({reviewCount})</span>
      )}
    </div>
  );
}
