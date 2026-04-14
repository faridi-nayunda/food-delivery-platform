"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeroProps {
  title: string;
  subtitle?: string;
  description?: string;
  breadcrumbs?: Breadcrumb[];
  icon?: React.ReactNode;
  accentColor?: string;
  children?: React.ReactNode;
  centered?: boolean;
}

const wordVariants = {
  hidden: { y: "100%", opacity: 0 },
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 200,
      damping: 24,
      delay: 0.15 + i * 0.04,
    },
  }),
};

export function PageHero({
  title,
  subtitle,
  description,
  breadcrumbs,
  icon,
  accentColor = "gold-500",
  children,
  centered = false,
}: PageHeroProps) {
  const titleWords = title.split(" ");

  return (
    <section className="relative overflow-hidden bg-brown-900 pb-16 pt-28 sm:pb-20 sm:pt-32">
      {/* Aurora background */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute -left-32 -top-32 h-[400px] w-[400px] rounded-full bg-gold-500/15 blur-[100px]"
          animate={{
            x: [0, 20, -15, 0],
            y: [0, -15, 20, 0],
            scale: [1, 1.08, 0.95, 1],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-20 -right-20 h-[300px] w-[300px] rounded-full bg-gold-400/10 blur-[80px]"
          animate={{
            x: [0, -20, 15, 0],
            y: [0, 15, -20, 0],
            scale: [1, 0.95, 1.08, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />
        <motion.div
          className="absolute left-1/2 top-1/4 h-[250px] w-[250px] rounded-full bg-brown-700/30 blur-[80px]"
          animate={{ scale: [1, 1.12, 0.95, 1] }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4,
          }}
        />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-[0.03]" />

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-cream to-transparent" />

      <div
        className={`container-max relative z-10 px-4 sm:px-6 lg:px-8 ${centered ? "text-center" : ""}`}
      >
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <motion.nav
            className={`mb-6 flex items-center gap-1.5 text-sm ${centered ? "justify-center" : ""}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
          >
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 text-white/20" />
                )}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="text-white/40 transition-colors hover:text-gold-400"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-white/70">{crumb.label}</span>
                )}
              </span>
            ))}
          </motion.nav>
        )}

        {/* Icon */}
        {icon && (
          <motion.div
            className={`mb-5 ${centered ? "flex justify-center" : ""}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 20,
              delay: 0.05,
            }}
          >
            {icon}
          </motion.div>
        )}

        {/* Title — word-by-word reveal */}
        <motion.h1
          className="font-heading text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          initial="hidden"
          animate="visible"
        >
          {titleWords.map((word, i) => (
            <span key={i} className="inline-block overflow-hidden mr-[0.2em]">
              <motion.span className="inline-block" custom={i} variants={wordVariants}>
                {word}
              </motion.span>
            </span>
          ))}
        </motion.h1>

        {/* Subtitle */}
        {subtitle && (
          <motion.p
            className="mt-2 text-xs font-medium uppercase tracking-widest text-gold-400"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            {subtitle}
          </motion.p>
        )}

        {/* Description */}
        {description && (
          <motion.p
            className={`mt-4 max-w-2xl text-base leading-relaxed text-white/50 sm:text-lg ${centered ? "mx-auto" : ""}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 24,
              delay: 0.3,
            }}
          >
            {description}
          </motion.p>
        )}

        {/* Custom children (CTA buttons, etc.) */}
        {children && (
          <motion.div
            className="mt-8"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 24,
              delay: 0.4,
            }}
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}
