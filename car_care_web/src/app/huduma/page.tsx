"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Wrench,
  Fuel,
  User,
  ShoppingBag,
  Car,
  AlertTriangle,
  ArrowRight,
  Map,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageHero } from "@/components/layout/page-hero";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";

const services = [
  {
    href: "/huduma/gereji",
    icon: Wrench,
    title: "Gereji",
    subtitle: "Garages",
    description:
      "Tafuta gereji bora karibu nawe kwa huduma za injini, breki, na zaidi.",
    color: "bg-brown-800",
    gradient: "from-brown-800/20 to-transparent",
  },
  {
    href: "/huduma/vituo",
    icon: Fuel,
    title: "Vituo vya Mafuta",
    subtitle: "Fuel Stations",
    description: "Vituo vya petroli, CNG, na EV charging karibu nawe.",
    color: "bg-success",
    gradient: "from-success/20 to-transparent",
  },
  {
    href: "/huduma/mafundi",
    icon: User,
    title: "Mafundi",
    subtitle: "Mechanics",
    description: "Mafundi wenye ujuzi wa magari ya aina mbalimbali.",
    color: "bg-info",
    gradient: "from-info/20 to-transparent",
  },
  {
    href: "/huduma/soko",
    icon: ShoppingBag,
    title: "Soko la Vipuri",
    subtitle: "Spare Parts",
    description:
      "Vipuri vya magari — vipya na vilivyotumika kwa bei nzuri.",
    color: "bg-warning",
    gradient: "from-warning/20 to-transparent",
  },
  {
    href: "/huduma/magari",
    icon: Car,
    title: "Magari ya Kuuza",
    subtitle: "Car Yards",
    description: "Tazama magari yanayouzwa kwenye yard mbalimbali Dar es Salaam.",
    color: "bg-brown-700",
    gradient: "from-brown-700/20 to-transparent",
  },
  {
    href: "/huduma/dharura",
    icon: AlertTriangle,
    title: "Msaada wa Dharura",
    subtitle: "Breakdown SOS",
    description: "Gari limesimama? Pata msaada wa haraka 24/7.",
    color: "bg-error",
    gradient: "from-error/20 to-transparent",
  },
];

export default function HudumaPage() {
  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <main className="min-h-screen bg-cream">
        <PageHero
          title="Huduma Zetu"
          subtitle="All Services"
          description="Huduma zote za magari unazozihitaji — mahali pamoja. Chagua huduma unayoitaka."
          breadcrumbs={[
            { label: "Nyumbani", href: "/" },
            { label: "Huduma" },
          ]}
          icon={
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-500/20 text-gold-400">
              <Map className="h-8 w-8" />
            </div>
          }
        />

        <section className="container-max px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <motion.div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.08 },
              },
            }}
            initial="hidden"
            animate="visible"
          >
            {services.map((service) => (
              <motion.div
                key={service.href}
                variants={{
                  hidden: { opacity: 0, y: 24, scale: 0.97 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: {
                      type: "spring",
                      stiffness: 200,
                      damping: 24,
                    },
                  },
                }}
              >
                <Link href={service.href}>
                  <SpotlightCard className="group h-full rounded-2xl border border-brown-900/5 bg-white shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-dramatic">
                    <div className="relative overflow-hidden p-7">
                      {/* Background gradient accent */}
                      <div
                        className={`absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br ${service.gradient} opacity-0 transition-opacity duration-500 group-hover:opacity-100`}
                      />

                      {/* Icon */}
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 20,
                        }}
                        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl ${service.color} text-white shadow-lg`}
                      >
                        <service.icon className="h-7 w-7" />
                      </motion.div>

                      {/* Content */}
                      <h3 className="relative mt-5 font-heading text-lg font-bold text-brown-900">
                        {service.title}
                      </h3>
                      <p className="relative text-xs font-medium uppercase tracking-wider text-gold-500">
                        {service.subtitle}
                      </p>
                      <p className="relative mt-3 text-sm leading-relaxed text-brown-600">
                        {service.description}
                      </p>

                      {/* Arrow */}
                      <div className="relative mt-5 flex items-center gap-2 text-sm font-semibold text-gold-500 transition-colors group-hover:text-gold-400">
                        <span>Tazama</span>
                        <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                      </div>
                    </div>
                  </SpotlightCard>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </section>
      </main>
      <Footer />
    </>
  );
}
