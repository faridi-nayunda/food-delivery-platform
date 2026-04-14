"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Wrench } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageHero } from "@/components/layout/page-hero";
import { PageSection, StaggerGrid, StaggerItem } from "@/components/layout/page-section";
import { SearchInput } from "@/components/ui/search-input";
import { FilterChips } from "@/components/ui/filter-chips";
import { ViewToggle } from "@/components/ui/view-toggle";
import { GarageCard } from "@/components/services/garage-card";
import { MapContainerWrapper } from "@/components/map/map-container";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";
import { Garage, MapMarkerData } from "@/data/types";

const garageTypes = [
  { value: "all", label: "Zote" },
  { value: "general", label: "Kawaida" },
  { value: "specialist", label: "Mtaalamu" },
  { value: "bodywork", label: "Body Work" },
  { value: "electrical", label: "Umeme" },
  { value: "tyres", label: "Matairi" },
];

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

export default function GerejiPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [garages, setGarages] = useState<Garage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGarages() {
      try {
        const res = await fetch("http://localhost:4000/api/v1/garages?limit=50");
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

  const filtered = useMemo(() => {
    return garages.filter((g) => {
      const matchesType = typeFilter === "all" || g.type === typeFilter;
      const matchesSearch =
        !search || g.name.toLowerCase().includes(search.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [garages, search, typeFilter]);

  const markers: MapMarkerData[] = useMemo(
    () =>
      filtered.map((g) => ({
        id: g.id,
        name: g.name,
        type: "garage" as const,
        coordinates: g.coordinates,
        rating: g.rating,
        distance: g.distance,
        phone: g.phone,
        isOpen: g.isOpen,
        subtitle: g.specialties.join(", "),
      })),
    [filtered],
  );

  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <main className="min-h-screen bg-cream">
        <PageHero
          title="Gereji"
          subtitle="Garages"
          description="Tafuta gereji bora karibu nawe Dar es Salaam. Angalia ukadiriaji, huduma, na masaa ya kufungua."
          breadcrumbs={[
            { label: "Nyumbani", href: "/" },
            { label: "Huduma", href: "/huduma" },
            { label: "Gereji" },
          ]}
          icon={
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brown-700/30 text-white">
              <Wrench className="h-7 w-7" />
            </div>
          }
        />

        {/* Map */}
        <PageSection className="py-6" delay={0.1}>
          <div className="isolate h-[300px] overflow-hidden rounded-2xl shadow-dramatic">
            <MapContainerWrapper markers={markers} zoom={12} />
          </div>
        </PageSection>

        {/* Filters */}
        <PageSection delay={0.15}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Tafuta gereji..."
                className="sm:w-72"
              />
              <FilterChips
                options={garageTypes}
                selected={typeFilter}
                onChange={setTypeFilter}
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-brown-500">
                {filtered.length} matokeo
              </span>
              <ViewToggle view={view} onChange={setView} />
            </div>
          </div>
        </PageSection>

        {/* Results */}
        <PageSection className="py-8 pb-16" delay={0.2}>
          {loading ? (
            <div className="py-16 text-center">
              <p className="text-brown-500">Inapakia gereji...</p>
            </div>
          ) : (
            <>
              <StaggerGrid
                className={
                  view === "grid"
                    ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                    : "space-y-4"
                }
              >
                {filtered.map((garage) => (
                  <StaggerItem key={garage.id}>
                    <GarageCard garage={garage} variant={view} />
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {filtered.length === 0 && (
                <div className="py-16 text-center">
                  <p className="text-brown-500">Hakuna gereji zilizopatikana.</p>
                </div>
              )}
            </>
          )}
        </PageSection>
      </main>
      <Footer />
    </>
  );
}
