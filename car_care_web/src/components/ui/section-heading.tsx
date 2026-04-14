interface SectionHeadingProps {
  label: string;
  heading: string;
  subtitle?: string;
  centered?: boolean;
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  label,
  heading,
  subtitle,
  centered = true,
  light = false,
  className = "",
}: SectionHeadingProps) {
  return (
    <div
      className={`
        mb-12 sm:mb-16
        ${centered ? "text-center" : "text-left"}
        ${className}
      `}
    >
      <span
        className={`
          mb-3 inline-block font-heading text-xs font-semibold uppercase tracking-widest
          ${light ? "text-gold-300" : "text-gold-500"}
        `}
      >
        {label}
      </span>

      <h2
        className={`
          mb-4 font-heading text-3xl font-bold sm:text-4xl lg:text-5xl
          ${light ? "text-white" : "text-brown-900"}
        `}
      >
        {heading}
      </h2>

      <div
        className={`
          mx-auto mb-6 h-1 w-16 rounded-full
          ${centered ? "mx-auto" : "mx-0"}
          ${light ? "bg-gold-400" : "bg-gold-500"}
        `}
      />

      {subtitle && (
        <p
          className={`
            mx-auto max-w-2xl text-base sm:text-lg
            ${light ? "text-brown-500/80" : "text-brown-600"}
          `}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
