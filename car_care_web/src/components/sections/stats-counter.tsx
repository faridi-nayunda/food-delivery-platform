"use client";

import { motion } from "framer-motion";
import { Users, Building2, CheckCircle2, Star } from "lucide-react";
import { NumberTicker } from "@/components/ui/number-ticker";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { type LucideIcon } from "lucide-react";

interface Stat {
  icon: LucideIcon;
  end: number;
  suffix: string;
  prefix?: string;
  label: string;
  sublabel: string;
  decimals?: number;
  color: string;
}

const stats: Stat[] = [
  {
    icon: Users,
    end: 10000,
    suffix: "+",
    label: "Watumiaji",
    sublabel: "Active users on platform",
    color: "from-gold-500 to-gold-300",
  },
  {
    icon: Building2,
    end: 500,
    suffix: "+",
    label: "Karakana",
    sublabel: "Registered garages",
    color: "from-brown-700 to-brown-500",
  },
  {
    icon: CheckCircle2,
    end: 50000,
    suffix: "+",
    label: "Huduma Zilizokamilika",
    sublabel: "Completed services",
    color: "from-success to-green-400",
  },
  {
    icon: Star,
    end: 4.8,
    suffix: "/5",
    label: "Wastani wa Ukadiriaji",
    sublabel: "Average rating",
    decimals: 1,
    color: "from-gold-400 to-gold-200",
  },
];

export function StatsCounter() {
  return (
    <section className="relative overflow-hidden bg-brown-900 py-20 sm:py-24 lg:py-28">
      {/* Background effects */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute -left-40 top-0 h-[400px] w-[400px] rounded-full bg-gold-500/20 blur-[120px]" />
        <div className="absolute -right-20 bottom-0 h-[300px] w-[300px] rounded-full bg-gold-400/15 blur-[100px]" />
      </div>
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-[0.03]" />

      <div className="container-max relative px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <motion.div
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
          <span className="mb-3 inline-block font-heading text-xs font-semibold uppercase tracking-widest text-gold-400">
            Takwimu Zetu
          </span>
          <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Tunaaminika na{" "}
            <span className="gradient-text-animated">Watanzania</span>
          </h2>
        </motion.div>

        <motion.div
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          variants={{
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {stats.map((stat) => (
            <motion.div
              key={stat.label}
              variants={{
                hidden: { opacity: 0, y: 24, scale: 0.95 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { type: "spring", stiffness: 200, damping: 24 },
                },
              }}
            >
              <SpotlightCard
                className="group rounded-2xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-sm transition-colors hover:border-white/20 hover:bg-white/10"
                spotlightColor="rgba(212, 130, 26, 0.08)"
              >
                {/* Icon */}
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-500/20 to-gold-500/5 transition-transform duration-300 group-hover:scale-110">
                  <stat.icon className="h-7 w-7 text-gold-400" />
                </div>

                {/* Number */}
                <div className="mb-2 font-heading text-4xl font-extrabold text-white sm:text-5xl">
                  <NumberTicker
                    value={stat.end}
                    suffix={stat.suffix}
                    prefix={stat.prefix}
                    decimalPlaces={stat.decimals || 0}
                  />
                </div>

                {/* Labels */}
                <p className="mb-1 text-sm font-semibold text-white/80">
                  {stat.label}
                </p>
                <p className="text-xs text-white/40">{stat.sublabel}</p>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
