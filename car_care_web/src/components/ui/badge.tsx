import { ReactNode } from "react";

type BadgeVariant = "gold" | "success" | "warning" | "error" | "info" | "brown";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  gold: "bg-gold-100 text-gold-500 border-gold-200",
  success: "bg-green-50 text-success border-green-200",
  warning: "bg-amber-50 text-warning border-amber-200",
  error: "bg-red-50 text-error border-red-200",
  info: "bg-blue-50 text-info border-blue-200",
  brown: "bg-brown-900/10 text-brown-800 border-brown-900/20",
};

export function Badge({
  variant = "gold",
  children,
  icon,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-full border
        px-3 py-1 text-xs font-medium
        ${variantClasses[variant]}
        ${className}
      `}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
