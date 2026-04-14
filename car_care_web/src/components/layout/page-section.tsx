"use client";

import { motion } from "framer-motion";

interface PageSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function PageSection({
  children,
  className = "",
  delay = 0,
}: PageSectionProps) {
  return (
    <motion.section
      className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 24,
        delay,
      }}
    >
      {children}
    </motion.section>
  );
}

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
}

export function StaggerGrid({ children, className = "" }: StaggerGridProps) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: { staggerChildren: 0.06 },
        },
      }}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
        visible: {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition: { type: "spring", stiffness: 200, damping: 24 },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
