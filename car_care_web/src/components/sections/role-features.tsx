"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ArrowRight } from "lucide-react";

interface RoleCard {
  image: string;
  titleSw: string;
  titleEn: string;
  description: string;
  gridClass: string;
  accent: string;
}

const roles: RoleCard[] = [
  {
    image:
      "https://images.pexels.com/photos/6870312/pexels-photo-6870312.jpeg?auto=compress&cs=tinysrgb&w=600",
    titleSw: "Mmiliki wa Gari",
    titleEn: "Car Owner",
    description:
      "Fuatilia gari lako, pata huduma bora na karakana za kuaminika. Usiache gari lako likae bila huduma tena.",
    gridClass: "md:col-span-2 md:row-span-2",
    accent: "from-gold-500/80 to-brown-900/90",
  },
  {
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600",
    titleSw: "Karakana",
    titleEn: "Garage",
    description:
      "Simamia karakana yako kwa urahisi. Pokea wateja wapya na kukuza biashara yako.",
    gridClass: "md:col-span-1",
    accent: "from-brown-800/80 to-brown-900/90",
  },
  {
    image:
      "https://images.pexels.com/photos/19818792/pexels-photo-19818792.jpeg?auto=compress&cs=tinysrgb&w=600",
    titleSw: "Yard",
    titleEn: "Yard Owner",
    description:
      "Uza vipuri na huduma zako kwa wateja zaidi. Fikia soko kubwa la magari Tanzania.",
    gridClass: "md:col-span-1",
    accent: "from-gold-400/80 to-brown-900/90",
  },
  {
    image:
      "https://images.pexels.com/photos/4439585/pexels-photo-4439585.jpeg?auto=compress&cs=tinysrgb&w=600",
    titleSw: "Fundi",
    titleEn: "Mechanic",
    description:
      "Pata kazi, jenga sifa yako na kuongeza kipato chako. Wasiliana na wateja moja kwa moja.",
    gridClass: "md:col-span-2",
    accent: "from-brown-700/80 to-brown-900/90",
  },
];

export function RoleFeatures() {
  return (
    <section className="section-padding bg-cream">
      <div className="container-max">
        {/* Section heading */}
        <motion.div
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
          <span className="mb-3 inline-block font-heading text-xs font-semibold uppercase tracking-widest text-gold-500">
            Huduma Zetu
          </span>
          <h2 className="mb-4 font-heading text-3xl font-bold text-brown-900 sm:text-4xl lg:text-5xl">
            Kwa Kila{" "}
            <span className="gradient-text-animated">Mtumiaji wa Magari</span>
          </h2>
          <p className="mx-auto max-w-2xl text-base text-brown-600">
            Iwe wewe ni mmiliki wa gari, karakana, yard au fundi — Car Care TZ
            ina kitu kwa ajili yako.
          </p>
        </motion.div>

        {/* Bento grid */}
        <motion.div
          className="grid gap-4 md:grid-cols-3 md:auto-rows-[280px]"
          variants={{
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {roles.map((role) => (
            <motion.div
              key={role.titleSw}
              className={role.gridClass}
              variants={{
                hidden: { opacity: 0, y: 24, scale: 0.98 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { type: "spring", stiffness: 200, damping: 24 },
                },
              }}
            >
              <SpotlightCard
                className="group h-full overflow-hidden rounded-2xl"
                spotlightColor="rgba(212, 130, 26, 0.15)"
              >
                <div className="relative h-full">
                  {/* Background image */}
                  <Image
                    src={role.image}
                    alt={role.titleSw}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />

                  {/* Gradient overlay */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${role.accent}`}
                  />

                  {/* Content at bottom */}
                  <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-gold-300">
                      {role.titleEn}
                    </p>
                    <h3 className="mb-3 font-heading text-xl font-bold text-white md:text-2xl">
                      {role.titleSw}
                    </h3>
                    <p className="max-w-sm text-sm leading-relaxed text-white/70">
                      {role.description}
                    </p>

                    {/* Hover arrow */}
                    <motion.div
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold-300 opacity-0 transition-opacity group-hover:opacity-100"
                      initial={false}
                    >
                      Jifunze Zaidi
                      <ArrowRight className="h-4 w-4" />
                    </motion.div>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
