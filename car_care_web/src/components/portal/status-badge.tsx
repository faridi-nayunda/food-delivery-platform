interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

const statusStyles: Record<string, string> = {
  // Job statuses
  SCHEDULED: "bg-info/10 text-info",
  IN_PROGRESS: "bg-warning/10 text-warning",
  COMPLETED: "bg-success/10 text-success",
  CANCELLED: "bg-error/10 text-error",

  // Booking statuses
  PENDING: "bg-warning/10 text-warning",
  CONFIRMED: "bg-info/10 text-info",

  // Verification statuses
  APPROVED: "bg-success/10 text-success",
  REJECTED: "bg-error/10 text-error",

  // Vehicle statuses
  AVAILABLE: "bg-success/10 text-success",
  RESERVED: "bg-warning/10 text-warning",
  SOLD: "bg-brown-500/10 text-brown-700",

  // Inquiry statuses
  NEW: "bg-info/10 text-info",
  RESPONDED: "bg-success/10 text-success",
  CLOSED: "bg-brown-500/10 text-brown-600",

  // User verified
  true: "bg-success/10 text-success",
  false: "bg-error/10 text-error",

  // Generic active/inactive
  ACTIVE: "bg-success/10 text-success",
  INACTIVE: "bg-brown-500/10 text-brown-600",

  // Extended statuses
  PENDING_REVIEW: "bg-info/10 text-info",
  EXPIRED: "bg-brown-500/10 text-brown-600",
  RESOLVED: "bg-success/10 text-success",
  OPEN: "bg-warning/10 text-warning",
  DECLINED: "bg-error/10 text-error",
  ACCEPTED: "bg-success/10 text-success",

  // Roles
  CAR_OWNER: "bg-info/10 text-info",
  GARAGE_OWNER: "bg-gold-500/10 text-gold-500",
  YARD_OWNER: "bg-success/10 text-success",
  MECHANIC: "bg-warning/10 text-warning",
  ADMIN: "bg-error/10 text-error",
};

const statusLabels: Record<string, string> = {
  SCHEDULED: "Imepangwa",
  IN_PROGRESS: "Inaendelea",
  COMPLETED: "Imekamilika",
  CANCELLED: "Imesitishwa",
  PENDING: "Inasubiri",
  CONFIRMED: "Imethibitishwa",
  APPROVED: "Imekubaliwa",
  REJECTED: "Imekataliwa",
  AVAILABLE: "Inapatikana",
  RESERVED: "Imehifadhiwa",
  SOLD: "Imeuzwa",
  NEW: "Mpya",
  RESPONDED: "Imejibiwa",
  CLOSED: "Imefungwa",
  ACTIVE: "Hai",
  INACTIVE: "Haifanyi kazi",
  true: "Ndio",
  false: "Hapana",
  PENDING_REVIEW: "Inapitiwa",
  EXPIRED: "Imeisha muda",
  RESOLVED: "Imetatuliwa",
  OPEN: "Wazi",
  DECLINED: "Imekataliwa",
  ACCEPTED: "Imekubaliwa",
  CAR_OWNER: "Mmiliki wa Gari",
  GARAGE_OWNER: "Mmiliki wa Karakana",
  YARD_OWNER: "Mmiliki wa Yard",
  MECHANIC: "Fundi",
  ADMIN: "Msimamizi",
};

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const style = statusStyles[status] || "bg-brown-500/10 text-brown-600";
  const label = statusLabels[status] || status;
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${style} ${sizeClass}`}
      title={status}
    >
      {label}
    </span>
  );
}
