"use client";

import { useState, useMemo, useEffect } from "react";
import { Fuel, Loader2 } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageHero } from "@/components/layout/page-hero";
import { PageSection, StaggerGrid, StaggerItem } from "@/components/layout/page-section";
import { SearchInput } from "@/components/ui/search-input";
import { FilterChips } from "@/components/ui/filter-chips";
import { StationCard } from "@/components/services/station-card";
import { MapContainerWrapper } from "@/components/map/map-container";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";
import { stationTypes } from "@/data/mock-stations";
import { FuelStation, MapMarkerData } from "@/data/types";

const API_BASE = "http://localhost:4000/api/v1";

export default function VituoPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [fuelStations, setFuelStations] = useState<FuelStation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStations() {
      try {
        const res = await fetch(`${API_BASE}/fuel-stations?limit=50`);
        const json = await res.json();
        if (json.success && json.data?.fuelStations) {
          const mapped: FuelStation[] = json.data.fuelStations.map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (s: any) => ({
              id: s.id,
              name: s.name,
              type: (s.type || "petrol").toLowerCase() as FuelStation["type"],
              image: s.coverImageUrl || s.image || "",
              distance: "",
              address: s.address || "",
              phone: s.phone || "",
              services: Array.isArray(s.services) ? s.services : [],
              pricePerLitre: s.priceRegular
                ? `TSh ${Number(s.priceRegular).toLocaleString()}`
                : undefined,
              isOpen: s.isOpen ?? true,
              coordinates: {
                lat: s.latitude ?? 0,
                lng: s.longitude ?? 0,
              },
            }),
          );
          setFuelStations(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch fuel stations:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStations();
  }, []);

  const filtered = useMemo(() => {
    return fuelStations.filter((s) => {
      const matchesType = typeFilter === "all" || s.type === typeFilter;
      const matchesSearch =
        !search || s.name.toLowerCase().includes(search.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [search, typeFilter, fuelStations]);

  const markers: MapMarkerData[] = useMemo(
    () =>
      filtered.map((s) => ({
        id: s.id,
        name: s.name,
        type: "station" as const,
        coordinates: s.coordinates,
        distance: s.distance,
        phone: s.phone,
        isOpen: s.isOpen,
        subtitle:
          s.type === "ev"
            ? "EV Charging"
            : s.type === "cng"
              ? "CNG"
              : "Petroli/Dizeli",
      })),
    [filtered],
  );

  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <main className="min-h-screen bg-cream">
        <PageHero
          title="Vituo vya Mafuta"
          subtitle="Fuel & EV Charging"
          description="Pata vituo vya petroli, CNG, na EV charging karibu nawe. Angalia bei na huduma."
          breadcrumbs={[
            { label: "Nyumbani", href: "/" },
            { label: "Huduma", href: "/huduma" },
            { label: "Vituo" },
          ]}
          icon={
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-success/30 text-white">
              <Fuel className="h-7 w-7" />
            </div>
          }
        />

        <PageSection className="py-6" delay={0.1}>
          <div className="isolate h-[300px] overflow-hidden rounded-2xl shadow-dramatic">
            <MapContainerWrapper markers={markers} zoom={12} />
          </div>
        </PageSection>

        <PageSection delay={0.15}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tafuta kituo..."
              className="sm:w-72"
            />
            <FilterChips
              options={stationTypes}
              selected={typeFilter}
              onChange={setTypeFilter}
            />
            <span className="text-sm font-medium text-brown-500">
              {filtered.length} vituo
            </span>
          </div>
        </PageSection>

        <PageSection className="py-8 pb-16" delay={0.2}>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
            </div>
          ) : (
            <>
              <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filtered.map((station) => (
                  <StaggerItem key={station.id}>
                    <StationCard station={station} />
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {filtered.length === 0 && (
                <div className="py-16 text-center">
                  <p className="text-brown-500">Hakuna vituo vilivyopatikana.</p>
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
