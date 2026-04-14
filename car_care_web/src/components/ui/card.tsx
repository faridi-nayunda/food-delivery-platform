import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: "sm" | "md" | "lg";
}

const paddingClasses = {
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({
  children,
  className = "",
  hover = true,
  padding = "md",
}: CardProps) {
  return (
    <div
      className={`
        rounded-xl bg-white shadow-card-default
        ${paddingClasses[padding]}
        ${hover ? "transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
