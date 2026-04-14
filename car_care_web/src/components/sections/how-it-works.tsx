"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Download, Search, ThumbsUp, ArrowRight } from "lucide-react";
import { type LucideIcon } from "lucide-react";

interface Step {
  icon: LucideIcon;
  step: number;
  titleSw: string;
  titleEn: string;
  description: string;
  accent: string;
}

const steps: Step[] = [
  {
    icon: Download,
    step: 1,
    titleSw: "Pakua Programu",
    titleEn: "Download App",
    description:
      "Pakua programu ya Car Care TZ kwenye simu yako na ufungue akaunti yako kwa dakika chache tu.",
    accent: "from-gold-500 to-gold-300",
  },
  {
    icon: Search,
    step: 2,
    titleSw: "Chagua Huduma",
    titleEn: "Choose Service",
    description:
      "Tafuta karakana, mafundi, au vipuri unavyohitaji. Linganisha bei na ukadiriaji wa watumiaji.",
    accent: "from-brown-700 to-brown-500",
  },
  {
    icon: ThumbsUp,
    step: 3,
    titleSw: "Furahia Huduma",
    titleEn: "Enjoy Service",
    description:
      "Pata huduma bora ya gari lako. Kadiri na kutoa maoni ili kusaidia wengine.",
    accent: "from-gold-400 to-gold-200",
  },
];

function StepCard({ step, index }: { step: Step; index: number }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 40 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            type: "spring",
            stiffness: 200,
            damping: 24,
            delay: index * 0.15,
          },
        },
      }}
      className="relative text-center"
    >
      {/* Connecting arrow (between cards, desktop only) */}
      {index < steps.length - 1 && (
        <div className="absolute -right-6 top-[60px] z-10 hidden lg:block">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 + index * 0.2 }}
          >
            <ArrowRight className="h-5 w-5 text-gold-400/50" />
          </motion.div>
        </div>
      )}

      {/* Step circle */}
      <div className="relative mx-auto mb-8">
        <motion.div
          className="mx-auto flex h-[120px] w-[120px] items-center justify-center rounded-full bg-white shadow-dramatic"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br ${step.accent} shadow-gold-glow`}
          >
            <step.icon className="h-8 w-8 text-white" />
          </div>
        </motion.div>

        {/* Step number badge */}
        <div className="absolute -right-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-brown-900 font-heading text-sm font-bold text-white shadow-lg ring-4 ring-offWhite">
          {step.step}
        </div>
      </div>

      {/* Title */}
      <h3 className="mb-1.5 font-heading text-xl font-bold text-brown-900">
        {step.titleSw}
      </h3>
      <p className="mb-4 text-xs font-medium uppercase tracking-wider text-gold-500">
        {step.titleEn}
      </p>

      {/* Description */}
      <p className="mx-auto max-w-xs text-sm leading-relaxed text-brown-600">
        {step.description}
      </p>
    </motion.div>
  );
}

export function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="kuhusu" className="section-padding bg-offWhite">
      <div className="container-max">
        {/* Section header */}
        <motion.div
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
          <span className="mb-3 inline-block font-heading text-xs font-semibold uppercase tracking-widest text-gold-500">
            Jinsi Inavyofanya Kazi
          </span>
          <h2 className="mb-4 font-heading text-3xl font-bold text-brown-900 sm:text-4xl lg:text-5xl">
            Hatua Tatu Rahisi
          </h2>
          <p className="mx-auto max-w-xl text-base text-brown-600">
            Anza kutumia Car Care TZ kwa hatua tatu rahisi tu.
          </p>
        </motion.div>

        <div ref={ref} className="relative">
          {/* Connecting line (desktop) */}
          <div className="absolute left-0 right-0 top-[60px] hidden lg:block">
            <div className="mx-auto h-px w-2/3 overflow-hidden">
              <motion.div
                className="h-full w-full bg-gradient-to-r from-transparent via-gold-400/40 to-transparent"
                initial={{ scaleX: 0 }}
                animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                style={{ originX: 0 }}
              />
            </div>
          </div>

          <motion.div
            className="grid gap-10 md:grid-cols-3 md:gap-12 lg:gap-16"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1 },
            }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {steps.map((step, i) => (
              <StepCard key={step.step} step={step} index={i} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
