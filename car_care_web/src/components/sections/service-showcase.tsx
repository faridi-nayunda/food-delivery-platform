"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench,
  Fuel,
  User,
  ShoppingBag,
  Car,
  AlertTriangle,
  Map,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { TiltCard } from "@/components/ui/tilt-card";
import { MapContainerWrapper } from "@/components/map/map-container";
import { fetchMapData } from "@/lib/build-markers";

interface ServiceItem {
  id: string;
  href: string;
  icon: React.ElementType;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  iconBg: string;
  image: string;
  stats: { label: string; value: string }[];
  features: string[];
  cta: string;
}

const services: ServiceItem[] = [
  {
    id: "ramani",
    href: "/huduma/ramani",
    icon: Map,
    title: "Ramani ya Huduma",
    subtitle: "Interactive Service Map",
    description:
      "Tazama gereji, vituo vya mafuta, na huduma zote kwenye ramani ya Dar es Salaam. Chuja kwa aina, angalia maelezo, na piga simu moja kwa moja.",
    color: "from-gold-500 to-gold-300",
    gradientFrom: "#D4821A",
    gradientTo: "#EBB45A",
    iconBg: "bg-gold-500",
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&h=500&fit=crop",
    stats: [
      { label: "Huduma", value: "50+" },
      { label: "Maeneo", value: "Dar" },
      { label: "Filters", value: "5" },
    ],
    features: [
      "Ramani hai ya huduma",
      "Chuja kwa aina",
      "Piga simu moja kwa moja",
    ],
    cta: "Fungua Ramani",
  },
  {
    id: "gereji",
    href: "/huduma/gereji",
    icon: Wrench,
    title: "Gereji",
    subtitle: "Garages",
    description:
      "Tafuta karakana bora karibu nawe. Angalia ukadiriaji, huduma zinazotolewa, na masaa ya kufungua.",
    color: "from-brown-800 to-brown-600",
    gradientFrom: "#5C3A1E",
    gradientTo: "#986F46",
    iconBg: "bg-brown-800",
    image:
      "https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=800&h=500&fit=crop",
    stats: [
      { label: "Gereji", value: "5+" },
      { label: "Rating", value: "4.5" },
      { label: "Aina", value: "5" },
    ],
    features: [
      "Ukadiriaji wa wateja",
      "Ramani ya eneo",
      "Piga simu au pata njia",
    ],
    cta: "Tafuta Gereji",
  },
  {
    id: "vituo",
    href: "/huduma/vituo",
    icon: Fuel,
    title: "Vituo vya Mafuta",
    subtitle: "Fuel & EV Charging",
    description:
      "Pata vituo vya petroli, CNG, na EV charging. Angalia bei za mafuta na huduma nyingine.",
    color: "from-green-600 to-green-400",
    gradientFrom: "#16A34A",
    gradientTo: "#4ADE80",
    iconBg: "bg-success",
    image:
      "https://images.unsplash.com/photo-1545262810-a5c4ef7e4b5a?w=800&h=500&fit=crop",
    stats: [
      { label: "Vituo", value: "4+" },
      { label: "Aina", value: "3" },
      { label: "24/7", value: "Yes" },
    ],
    features: ["Petroli, CNG, na EV", "Bei za sasa", "Huduma za ziada"],
    cta: "Tafuta Kituo",
  },
  {
    id: "mafundi",
    href: "/huduma/mafundi",
    icon: User,
    title: "Mafundi",
    subtitle: "Mechanics Directory",
    description:
      "Pata mafundi wenye uzoefu na ujuzi wa aina mbalimbali. Wapo wanaokuja nyumbani kwako.",
    color: "from-blue-600 to-blue-400",
    gradientFrom: "#2563EB",
    gradientTo: "#60A5FA",
    iconBg: "bg-info",
    image:
      "https://images.pexels.com/photos/4439585/pexels-photo-4439585.jpeg?auto=compress&cs=tinysrgb&w=800",
    stats: [
      { label: "Mafundi", value: "4+" },
      { label: "Nyumbani", value: "3" },
      { label: "Miaka", value: "10+" },
    ],
    features: [
      "Anakuja nyumbani",
      "Ukadiriaji wa wateja",
      "Utaalamu mbalimbali",
    ],
    cta: "Tafuta Fundi",
  },
  {
    id: "soko",
    href: "/huduma/soko",
    icon: ShoppingBag,
    title: "Soko la Vipuri",
    subtitle: "Spare Parts Marketplace",
    description:
      "Nunua vipuri vya magari — vipya, vilivyotumika, na vilivyofanyiwa kazi.",
    color: "from-amber-500 to-amber-300",
    gradientFrom: "#F59E0B",
    gradientTo: "#FCD34D",
    iconBg: "bg-warning",
    image:
      "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&h=500&fit=crop",
    stats: [
      { label: "Vipuri", value: "15+" },
      { label: "Maduka", value: "3" },
      { label: "Kategoria", value: "7" },
    ],
    features: [
      "Vipya na vilivyotumika",
      "Bei nzuri",
      "Maduka ya kuaminika",
    ],
    cta: "Tazama Vipuri",
  },
  {
    id: "magari",
    href: "/huduma/magari",
    icon: Car,
    title: "Magari ya Kuuza",
    subtitle: "Car Yards",
    description:
      "Tazama magari yanayouzwa kwenye yard mbalimbali. Angalia bei, hali, na maelezo.",
    color: "from-brown-700 to-brown-500",
    gradientFrom: "#7A5432",
    gradientTo: "#B6895A",
    iconBg: "bg-brown-700",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&h=500&fit=crop",
    stats: [
      { label: "Yard", value: "4" },
      { label: "Magari", value: "159" },
      { label: "Brands", value: "10+" },
    ],
    features: [
      "Picha za magari",
      "Bei na hali",
      "Wasiliana na muuzaji",
    ],
    cta: "Tazama Magari",
  },
  {
    id: "dharura",
    href: "/huduma/dharura",
    icon: AlertTriangle,
    title: "Msaada wa Dharura",
    subtitle: "Breakdown SOS",
    description:
      "Gari limesimama? Pata msaada wa haraka kutoka kwa mafundi na gereji zilizo karibu nawe.",
    color: "from-red-600 to-red-400",
    gradientFrom: "#DC2626",
    gradientTo: "#F87171",
    iconBg: "bg-error",
    image:
      "https://images.unsplash.com/photo-1578844251758-2f71da64c96f?w=800&h=500&fit=crop",
    stats: [
      { label: "24/7", value: "Saa" },
      { label: "Muda", value: "<30m" },
      { label: "Aina", value: "6" },
    ],
    features: ["Msaada wa haraka", "Gereji za dharura", "Piga simu moja"],
    cta: "Pata Msaada",
  },
];

const legendItems = [
  { label: "Gereji", color: "#D4821A" },
  { label: "Vituo", color: "#22C55E" },
  { label: "Parking", color: "#8B5CF6" },
];

export function ServiceShowcase() {
  const [active, setActive] = useState(0);
  const [markers, setMarkers] = useState<import("@/data/types").MapMarkerData[]>([]);
  const current = services[active];
  const isMapActive = current.id === "ramani";

  useEffect(() => {
    if (isMapActive) {
      fetchMapData("all").then((data) => setMarkers(data.markers)).catch(() => setMarkers([]));
    }
  }, [isMapActive]);

  return (
    <section
      id="huduma"
      className="relative overflow-hidden bg-offWhite py-20 sm:py-24 lg:py-32"
    >
      {/* Background mesh */}
      <div className="absolute inset-0 bg-mesh-gradient" />

      <div className="container-max relative px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
          <span className="mb-3 inline-block font-heading text-xs font-semibold uppercase tracking-widest text-gold-500">
            Gundua Huduma
          </span>
          <h2 className="mb-4 font-heading text-3xl font-bold text-brown-900 sm:text-4xl lg:text-5xl">
            Huduma za Magari —{" "}
            <span className="gradient-text-animated">Mahali Pamoja</span>
          </h2>
          <p className="mx-auto max-w-2xl text-base text-brown-600 sm:text-lg">
            Chagua huduma unayoitaka na utapata maelezo kamili.
          </p>
        </motion.div>

        {/* Service selector — animated pill tabs with layoutId */}
        <div className="mb-12 flex justify-center">
          <div className="flex flex-wrap justify-center gap-2">
            {services.map((service, i) => (
              <button
                key={service.id}
                onClick={() => setActive(i)}
                className="relative flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-200"
              >
                {active === i && (
                  <motion.div
                    layoutId="service-pill"
                    className="absolute inset-0 rounded-full bg-gold-500 shadow-lg shadow-gold-500/25"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 35,
                    }}
                  />
                )}
                <service.icon
                  className={`relative h-4 w-4 ${
                    active === i ? "text-white" : "text-brown-500"
                  }`}
                />
                <span
                  className={`relative hidden sm:inline ${
                    active === i ? "text-white" : "text-brown-700"
                  }`}
                >
                  {service.title}
                </span>
                <span
                  className={`relative sm:hidden ${
                    active === i ? "text-white" : "text-brown-700"
                  }`}
                >
                  {service.title.split(" ")[0]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Immersive preview card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -20, filter: "blur(4px)" }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {isMapActive ? (
              /* ── Ramani tab: inline interactive map ── */
              <div className="overflow-hidden rounded-3xl bg-white shadow-dramatic">
                {/* Gold accent bar */}
                <div className="h-1 w-full bg-gold-gradient" />
                <div className="grid lg:grid-cols-5">
                  {/* Map side — 3 cols on desktop */}
                  <motion.div
                    className="relative h-64 sm:h-80 lg:col-span-3 lg:h-auto lg:min-h-[480px]"
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 24,
                      delay: 0.1,
                    }}
                  >
                    <MapContainerWrapper
                      markers={markers}
                      zoom={12}
                      className="!rounded-none"
                    />

                    {/* Color legend overlay */}
                    <div className="absolute bottom-4 left-4 z-[400] rounded-xl border border-white/20 bg-white/90 px-3 py-2.5 shadow-lg backdrop-blur-md">
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-brown-500">
                        Aina za Huduma
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {legendItems.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center gap-2"
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ background: item.color }}
                            />
                            <span className="text-xs font-medium text-brown-700">
                              {item.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Map icon badge */}
                    <div className="absolute left-4 top-4 z-[400]">
                      <motion.div
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 20,
                          delay: 0.1,
                        }}
                        className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-500 shadow-xl"
                      >
                        <Map className="h-6 w-6 text-white" />
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* Content side — 2 cols on desktop */}
                  <div className="flex flex-col justify-center p-8 lg:col-span-2 lg:p-10">
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15, duration: 0.3 }}
                    >
                      <p className="text-xs font-semibold uppercase tracking-widest text-gold-500">
                        {current.subtitle}
                      </p>
                      <h3 className="mt-2 font-heading text-2xl font-bold text-brown-900 sm:text-3xl">
                        {current.title}
                      </h3>
                      <p className="mt-4 text-sm leading-relaxed text-brown-600">
                        {current.description}
                      </p>

                      {/* Stats row */}
                      <div className="mt-6 flex gap-4">
                        {current.stats.map((stat, si) => (
                          <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + si * 0.08 }}
                            className="rounded-xl bg-offWhite px-4 py-3 text-center"
                          >
                            <p className="text-xl font-bold text-gold-500">
                              {stat.value}
                            </p>
                            <p className="text-[10px] font-medium uppercase tracking-wider text-brown-500">
                              {stat.label}
                            </p>
                          </motion.div>
                        ))}
                      </div>

                      {/* Features */}
                      <ul className="mt-6 space-y-3">
                        {current.features.map((feature, i) => (
                          <motion.li
                            key={feature}
                            initial={{ opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 200,
                              damping: 24,
                              delay: 0.25 + i * 0.08,
                            }}
                            className="flex items-center gap-3"
                          >
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-100">
                              <CheckCircle className="h-4 w-4 text-gold-500" />
                            </div>
                            <span className="text-sm font-medium text-brown-700">
                              {feature}
                            </span>
                          </motion.li>
                        ))}
                      </ul>

                      {/* CTA */}
                      <div className="mt-8 flex items-center gap-4">
                        <Link href={current.href}>
                          <motion.button
                            whileHover={{ scale: 1.04, y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 20,
                            }}
                            className="inline-flex items-center gap-2 rounded-full bg-gold-gradient px-7 py-3.5 font-heading text-sm font-semibold text-white shadow-lg shadow-gold-500/25 transition-shadow hover:shadow-gold-glow"
                          >
                            Fungua Ramani Kamili
                            <ArrowRight className="h-4 w-4" />
                          </motion.button>
                        </Link>
                        <Link
                          href="/huduma"
                          className="text-sm font-semibold text-brown-500 transition-colors hover:text-gold-500"
                        >
                          Huduma Zote &rarr;
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            ) : (
              /* ── Other tabs: existing TiltCard + static image ── */
              <TiltCard
                className="overflow-hidden rounded-3xl bg-white shadow-dramatic"
                tiltAmount={3}
              >
                <div className="grid lg:grid-cols-2">
                  {/* Image side */}
                  <div className="relative h-64 overflow-hidden sm:h-80 lg:h-auto lg:min-h-[480px]">
                    <Image
                      src={current.image}
                      alt={current.title}
                      fill
                      className="object-cover transition-transform duration-700"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                    {/* Gradient overlay */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${current.color} opacity-60 mix-blend-multiply`}
                    />
                    {/* Inner glow */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                    {/* Floating stats */}
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <div className="flex gap-3">
                        {current.stats.map((stat, si) => (
                          <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 + si * 0.08 }}
                            className="rounded-2xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur-md"
                          >
                            <p className="text-2xl font-bold text-white">
                              {stat.value}
                            </p>
                            <p className="text-[10px] font-medium uppercase tracking-wider text-white/80">
                              {stat.label}
                            </p>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Service icon badge */}
                    <div className="absolute left-6 top-6">
                      <motion.div
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 20,
                          delay: 0.1,
                        }}
                        className={`flex h-16 w-16 items-center justify-center rounded-2xl ${current.iconBg} shadow-xl`}
                      >
                        <current.icon className="h-8 w-8 text-white" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Content side */}
                  <div className="flex flex-col justify-center p-8 lg:p-14">
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15, duration: 0.3 }}
                    >
                      <p className="text-xs font-semibold uppercase tracking-widest text-gold-500">
                        {current.subtitle}
                      </p>
                      <h3 className="mt-2 font-heading text-2xl font-bold text-brown-900 sm:text-3xl lg:text-4xl">
                        {current.title}
                      </h3>
                      <p className="mt-5 text-base leading-relaxed text-brown-600">
                        {current.description}
                      </p>

                      {/* Features with staggered reveal */}
                      <ul className="mt-8 space-y-4">
                        {current.features.map((feature, i) => (
                          <motion.li
                            key={feature}
                            initial={{ opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 200,
                              damping: 24,
                              delay: 0.25 + i * 0.08,
                            }}
                            className="flex items-center gap-3"
                          >
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-100">
                              <CheckCircle className="h-4 w-4 text-gold-500" />
                            </div>
                            <span className="text-sm font-medium text-brown-700">
                              {feature}
                            </span>
                          </motion.li>
                        ))}
                      </ul>

                      {/* CTA */}
                      <div className="mt-10 flex items-center gap-4">
                        <Link href={current.href}>
                          <motion.button
                            whileHover={{ scale: 1.04, y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 20,
                            }}
                            className="inline-flex items-center gap-2 rounded-full bg-gold-gradient px-7 py-3.5 font-heading text-sm font-semibold text-white shadow-lg shadow-gold-500/25 transition-shadow hover:shadow-gold-glow"
                          >
                            {current.cta}
                            <ArrowRight className="h-4 w-4" />
                          </motion.button>
                        </Link>
                        <Link
                          href="/huduma"
                          className="text-sm font-semibold text-brown-500 transition-colors hover:text-gold-500"
                        >
                          Huduma Zote &rarr;
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </TiltCard>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Quick links with spotlight effect */}
        <motion.div
          className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7"
          variants={{
            visible: { transition: { staggerChildren: 0.05 } },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {services.map((service, i) => (
            <motion.div
              key={service.id}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { type: "spring", stiffness: 200, damping: 24 },
                },
              }}
            >
              <SpotlightCard
                className={`rounded-xl transition-all duration-300 ${
                  active === i
                    ? "bg-gold-500/10 ring-2 ring-gold-500/30"
                    : "bg-white hover:bg-offWhite"
                } shadow-card-default hover:shadow-hover-lift`}
              >
                <Link
                  href={service.href}
                  className="group flex flex-col items-center p-4 text-center"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 ${
                      active === i
                        ? `${service.iconBg} text-white`
                        : "bg-offWhite text-brown-600 group-hover:text-gold-500"
                    }`}
                  >
                    <service.icon className="h-5 w-5" />
                  </div>
                  <p
                    className={`mt-2 text-xs font-semibold ${
                      active === i ? "text-gold-500" : "text-brown-700"
                    }`}
                  >
                    {service.title.split(" ")[0]}
                  </p>
                </Link>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
