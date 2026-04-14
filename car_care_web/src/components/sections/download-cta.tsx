"use client";

import { motion } from "framer-motion";
import { Apple, Play, Sparkles, Shield, Zap } from "lucide-react";

export function DownloadCta() {
  return (
    <section className="relative overflow-hidden bg-brown-900 py-24 sm:py-32">
      {/* Aurora background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-brown-900 via-brown-900/95 to-brown-900" />
        <motion.div
          className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-gold-500/15 blur-[120px]"
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -20, 30, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-20 bottom-0 h-[400px] w-[400px] rounded-full bg-gold-400/10 blur-[100px]"
          animate={{
            x: [0, -30, 20, 0],
            y: [0, 20, -30, 0],
            scale: [1, 0.95, 1.1, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />
        <motion.div
          className="absolute left-1/3 top-1/3 h-[300px] w-[300px] rounded-full bg-brown-700/20 blur-[80px]"
          animate={{
            scale: [1, 1.15, 0.95, 1],
          }}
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

      <div className="container-max relative z-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <span className="mb-8 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-5 py-2 text-xs font-medium text-gold-300 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Bure Kabisa — Pakua Sasa
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h2
            className="mb-5 font-heading text-3xl font-bold text-white sm:text-4xl lg:text-6xl"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 200, damping: 24, delay: 0.1 }}
          >
            Pakua Car Care TZ{" "}
            <span className="gradient-text-animated">Leo!</span>
          </motion.h2>

          <motion.p
            className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-white/50 sm:text-lg"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 200, damping: 24, delay: 0.2 }}
          >
            Jiunge na maelfu ya Watanzania wanaotumia Car Care TZ kupata
            huduma bora za magari.
          </motion.p>

          {/* Store Buttons */}
          <motion.div
            className="flex flex-col items-center justify-center gap-4 sm:flex-row"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 200, damping: 24, delay: 0.3 }}
          >
            <motion.a
              href="#"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-7 py-4 backdrop-blur-md transition-colors hover:bg-white/15"
            >
              <Apple className="h-9 w-9 text-white" />
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-white/50">
                  Pakua kwenye
                </p>
                <p className="font-heading text-lg font-bold text-white">
                  App Store
                </p>
              </div>
            </motion.a>

            <motion.a
              href="#"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-7 py-4 backdrop-blur-md transition-colors hover:bg-white/15"
            >
              <Play className="h-9 w-9 text-white" />
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-white/50">
                  Pata kwenye
                </p>
                <p className="font-heading text-lg font-bold text-white">
                  Google Play
                </p>
              </div>
            </motion.a>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-white/30"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-gold-500/50" />
              <span>Salama & Faragha</span>
            </div>
            <div className="h-3 w-px bg-white/10" />
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-gold-500/50" />
              <span>Haraka & Rahisi</span>
            </div>
            <div className="h-3 w-px bg-white/10" />
            <span>Android & iOS</span>
            <div className="h-3 w-px bg-white/10" />
            <span>Hakuna malipo ya kujisajili</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
