"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Phone, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BreakdownBannerProps {
  className?: string;
}

export function BreakdownBanner({ className = "" }: BreakdownBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`overflow-hidden rounded-2xl bg-hero-gradient p-6 sm:p-8 ${className}`}
    >
      <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
        <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-error/20">
          <AlertTriangle className="h-8 w-8 text-error" />
        </div>
        <div className="flex-1">
          <h3 className="font-heading text-xl font-bold text-white sm:text-2xl">
            Gari Limesimama?
          </h3>
          <p className="mt-1 text-sm text-brown-500">
            Pakua app yetu ili kupata msaada wa haraka kutoka kwa mafundi na
            gereji zilizo karibu nawe. Huduma ya dharura 24/7.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-shrink-0">
          <a href="tel:+255222000000">
            <Button variant="primary" size="lg">
              <Phone className="h-4 w-4" />
              Piga Dharura
            </Button>
          </a>
          <Button variant="outlined" size="md">
            <Download className="h-4 w-4" />
            Pakua App
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
