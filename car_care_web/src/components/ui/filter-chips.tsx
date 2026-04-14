"use client";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterChipsProps {
  options: FilterOption[];
  selected: string;
  onChange: (value: string) => void;
  className?: string;
}

export function FilterChips({
  options,
  selected,
  onChange,
  className = "",
}: FilterChipsProps) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`
            rounded-full px-4 py-2 text-sm font-medium transition-all duration-200
            ${
              selected === option.value
                ? "bg-gold-500 text-white shadow-md"
                : "bg-white text-brown-700 hover:bg-offWhite border border-offWhite"
            }
          `}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
