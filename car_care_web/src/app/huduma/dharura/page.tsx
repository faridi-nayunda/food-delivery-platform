"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Car,
  Battery,
  Flame,
  Droplets,
  Key,
  Wrench,
  Phone,
  Download,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageHero } from "@/components/layout/page-hero";
import { PageSection, StaggerGrid, StaggerItem } from "@/components/layout/page-section";
import { MapContainerWrapper } from "@/components/map/map-container";
import { BreakdownBanner } from "@/components/services/breakdown-banner";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";
import { Garage, MapMarkerData } from "@/data/types";

const API_BASE = "http://localhost:4000/api/v1";

const API_TYPE_MAP: Record<string, Garage["type"]> = {
  WORKSHOP: "general",
  SPECIALIST: "specialist",
  FUNDI: "general",
  DEALER: "specialist",
};

function mapApiGarage(g: Record<string, unknown>): Garage {
  return {
    id: g.id as string,
    name: g.name as string,
    type: API_TYPE_MAP[(g.type as string) ?? ""] ?? "general",
    image: (g.coverImageUrl as string) ?? (g.logoUrl as string) ?? "",
    rating: (g.rating as number) ?? 0,
    reviewCount: (g.reviewCount as number) ?? 0,
    distance: "",
    address: [g.address, g.city, g.region].filter(Boolean).join(", "),
    phone: (g.phone as string) ?? "",
    isOpen: (g.status as string) === "ACTIVE",
    openHours: Array.isArray(g.hours) && (g.hours as Array<Record<string, unknown>>).length > 0
      ? `${(g.hours as Array<Record<string, unknown>>)[0].open ?? ""} - ${(g.hours as Array<Record<string, unknown>>)[0].close ?? ""}`
      : "",
    specialties: Array.isArray(g.services)
      ? (g.services as Array<Record<string, unknown>>).map((s) => (s.name as string) ?? String(s))
      : [],
    brands: [],
    coordinates: {
      lat: (g.latitude as number) ?? -6.7924,
      lng: (g.longitude as number) ?? 39.2083,
    },
  };
}

const issueTypes = [
  {
    icon: Car,
    title: "Gari Limesimama",
    subtitle: "Breakdown",
    description: "Injini imezima au haiwaki tena.",
  },
  {
    icon: Battery,
    title: "Betri Imeisha",
    subtitle: "Dead Battery",
    description: "Betri imechoka au imeisha nguvu.",
  },
  {
    icon: Flame,
    title: "Joto Kupita Kiasi",
    subtitle: "Overheating",
    description: "Injini ina joto zaidi ya kawaida.",
  },
  {
    icon: Droplets,
    title: "Mafuta Yanavuja",
    subtitle: "Oil/Fluid Leak",
    description: "Mafuta au maji yanatoka mahali pasipostahili.",
  },
  {
    icon: Key,
    title: "Funguo Zimepotea",
    subtitle: "Lost Keys",
    description: "Umepoteza funguo za gari lako.",
  },
  {
    icon: Wrench,
    title: "Tairi Imepasuka",
    subtitle: "Flat Tyre",
    description: "Tairi imepasuka au imepungua hewa.",
  },
];

export default function DharuraPage() {
  const [garages, setGarages] = useState<Garage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGarages() {
      try {
        const res = await fetch(`${API_BASE}/garages?limit=50`);
        const json = await res.json();
        if (json.success && json.data?.garages) {
          setGarages(json.data.garages.map(mapApiGarage));
        }
      } catch (err) {
        console.error("Failed to fetch garages:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchGarages();
  }, []);

  const emergencyMarkers: MapMarkerData[] = useMemo(
    () =>
      garages
        .filter((g) => g.isOpen)
        .map((g) => ({
          id: g.id,
          name: g.name,
          type: "sos" as const,
          coordinates: g.coordinates,
          rating: g.rating,
          distance: g.distance,
          phone: g.phone,
          isOpen: g.isOpen,
          subtitle: "Gereji ya Dharura",
        })),
    [garages],
  );

  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <main className="min-h-screen bg-cream">
        <PageHero
          title="Msaada wa Dharura"
          subtitle="Breakdown SOS — 24/7"
          description="Gari limesimama? Pata msaada wa haraka kutoka kwa mafundi na gereji zilizo karibu nawe."
          breadcrumbs={[
            { label: "Nyumbani", href: "/" },
            { label: "Huduma", href: "/huduma" },
            { label: "Dharura" },
          ]}
          centered
          icon={
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-error/20">
              <AlertTriangle className="h-8 w-8 text-error" />
            </div>
          }
        >
          <div className="flex justify-center gap-3">
            <motion.a
              href="tel:+255222000000"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="inline-flex items-center gap-2 rounded-full bg-error px-7 py-3.5 font-heading text-sm font-semibold text-white shadow-lg"
            >
              <Phone className="h-4 w-4" />
              Piga Dharura
            </motion.a>
            <motion.button
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 font-heading text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              <Download className="h-4 w-4" />
              Pakua App
            </motion.button>
          </div>
        </PageHero>

        {/* Issue types */}
        <PageSection className="py-10" delay={0.1}>
          <h2 className="mb-2 font-heading text-xl font-bold text-brown-900">
            Aina za Tatizo
          </h2>
          <p className="mb-6 text-sm text-brown-600">
            Chagua aina ya tatizo la gari lako ili kupata msaada unaofaa.
          </p>
          <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {issueTypes.map((issue) => (
              <StaggerItem key={issue.title}>
                <SpotlightCard
                  className="group rounded-xl border border-brown-900/5 bg-white p-5 shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift"
                  spotlightColor="rgba(239, 68, 68, 0.08)"
                >
                  <div className="flex items-center gap-4">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 20,
                      }}
                      className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-error/10 text-error"
                    >
                      <issue.icon className="h-6 w-6" />
                    </motion.div>
                    <div>
                      <h3 className="font-heading text-sm font-bold text-brown-900">
                        {issue.title}
                      </h3>
                      <p className="text-xs font-medium text-brown-500">
                        {issue.subtitle}
                      </p>
                      <p className="mt-1 text-xs text-brown-600">
                        {issue.description}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </PageSection>

        {/* Emergency garages map */}
        <PageSection className="pb-8" delay={0.2}>
          <h2 className="mb-2 font-heading text-xl font-bold text-brown-900">
            Gereji za Dharura Karibu Nawe
          </h2>
          <p className="mb-4 text-sm text-brown-600">
            Gereji zilizo wazi sasa hivi ambazo zinaweza kukusaidia.
          </p>
          {loading ? (
            <div className="flex h-[400px] items-center justify-center rounded-2xl bg-white shadow-dramatic">
              <p className="text-brown-500">Inapakia gereji za dharura...</p>
            </div>
          ) : (
            <div className="isolate h-[400px] overflow-hidden rounded-2xl shadow-dramatic">
              <MapContainerWrapper markers={emergencyMarkers} zoom={12} />
            </div>
          )}
        </PageSection>

        {/* Download CTA */}
        <PageSection className="pb-16" delay={0.25}>
          <BreakdownBanner />
        </PageSection>
      </main>
      <Footer />
    </>
  );
}
