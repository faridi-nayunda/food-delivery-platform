import { forwardRef, ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "outlined" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-gold-gradient text-white shadow-lg hover:shadow-gold-glow hover:brightness-110 active:brightness-95",
  outlined:
    "bg-transparent border-2 border-gold-500 text-gold-500 hover:bg-gold-500/10 active:bg-gold-500/20",
  ghost:
    "bg-transparent text-gold-500 hover:bg-gold-500/10 active:bg-gold-500/20",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-6 py-2.5 text-sm",
  lg: "px-8 py-3 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      className = "",
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        className={`
          inline-flex items-center justify-center gap-2 rounded-full
          font-heading font-semibold
          transition-all duration-300 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-gold-400 focus:ring-offset-2
          disabled:cursor-not-allowed disabled:opacity-50
          ${variantClasses[variant]}
          ${sizeClasses[size]}
          ${fullWidth ? "w-full" : ""}
          ${className}
        `}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
