"use client";

interface FormFieldProps {
  label: string;
  type?: "text" | "email" | "number" | "tel" | "password" | "textarea" | "select";
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  options?: { value: string; label: string }[];
  rows?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  icon?: React.ReactNode;
}

export function FormField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  options,
  rows = 3,
  min,
  max,
  disabled = false,
  required = false,
  error,
  icon,
}: FormFieldProps) {
  const baseClass =
    "w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 transition-colors focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500 disabled:opacity-50";

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-brown-900">
        {label}
        {required && <span className="ml-1 text-error">*</span>}
      </label>
      {type === "textarea" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          className={baseClass}
        />
      ) : type === "select" ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={baseClass}
        >
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <div className="relative">
          {icon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-brown-500">{icon}</span>
            </div>
          )}
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            min={min}
            max={max}
            disabled={disabled}
            className={`${baseClass} ${icon ? "pl-10" : ""}`}
          />
        </div>
      )}
      {error && <p className="mt-1 text-xs text-error">{error}</p>}
    </div>
  );
}
