"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Car, X, Loader2 } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageHero } from "@/components/layout/page-hero";
import { PageSection, StaggerGrid, StaggerItem } from "@/components/layout/page-section";
import { SearchInput } from "@/components/ui/search-input";
import { CarYardCard } from "@/components/services/car-yard-card";
import { VehicleCard } from "@/components/services/vehicle-card";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";
import { CarYard, Vehicle } from "@/data/types";

const API_BASE = "http://localhost:4000/api/v1";

export default function MagariPage() {
  const [search, setSearch] = useState("");
  const [selectedYard, setSelectedYard] = useState<string | null>(null);
  const [carYards, setCarYards] = useState<CarYard[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehiclesLoading, setVehiclesLoading] = useState(false);

  useEffect(() => {
    async function fetchYards() {
      try {
        const res = await fetch(`${API_BASE}/yards?limit=50`);
        const json = await res.json();
        if (json.success && json.data?.yards) {
          const mapped: CarYard[] = json.data.yards.map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (y: any) => ({
              id: y.id,
              name: y.name || "",
              image: y.coverImageUrl || y.image || "",
              address: y.address || "",
              phone: y.phone || "",
              rating: y.rating ?? 0,
              stockCount: y.stockCount ?? y.vehicleCount ?? 0,
              brands: Array.isArray(y.brands) ? y.brands : [],
              priceRange: y.priceRange || "",
              vehicles: [],
              coordinates: {
                lat: y.latitude ?? 0,
                lng: y.longitude ?? 0,
              },
            }),
          );
          setCarYards(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch car yards:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchYards();
  }, []);

  // Fetch vehicles when a yard is selected
  useEffect(() => {
    if (!selectedYard) return;
    const yard = carYards.find((y) => y.id === selectedYard);
    if (yard && yard.vehicles.length > 0) return; // already fetched

    async function fetchVehicles() {
      setVehiclesLoading(true);
      try {
        const res = await fetch(
          `${API_BASE}/yards/${selectedYard}/vehicles?limit=20`,
        );
        const json = await res.json();
        if (json.success && json.data?.vehicles) {
          const vehicles: Vehicle[] = json.data.vehicles.map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (v: any) => ({
              id: v.id,
              make: v.make || "",
              model: v.model || "",
              year: v.year ?? 0,
              price: v.price
                ? `TSh ${Number(v.price).toLocaleString()}`
                : "",
              mileage: v.mileage
                ? `${Number(v.mileage).toLocaleString()} km`
                : "",
              image: v.imageUrl || v.image || "",
              fuelType: v.fuelType || "",
              transmission: v.transmission || "",
              condition: v.condition || "good",
            }),
          );
          setCarYards((prev) =>
            prev.map((y) =>
              y.id === selectedYard ? { ...y, vehicles } : y,
            ),
          );
        }
      } catch (err) {
        console.error("Failed to fetch vehicles:", err);
      } finally {
        setVehiclesLoading(false);
      }
    }
    fetchVehicles();
  }, [selectedYard, carYards]);

  const filteredYards = carYards.filter(
    (y) => !search || y.name.toLowerCase().includes(search.toLowerCase()),
  );

  const selectedYardData = carYards.find((y) => y.id === selectedYard);

  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <main className="min-h-screen bg-cream">
        <PageHero
          title="Magari ya Kuuza"
          subtitle="Car Yards"
          description="Tazama magari yanayouzwa kwenye yard mbalimbali Dar es Salaam. Angalia bei, hali, na maelezo."
          breadcrumbs={[
            { label: "Nyumbani", href: "/" },
            { label: "Huduma", href: "/huduma" },
            { label: "Magari" },
          ]}
          icon={
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brown-700/30 text-white">
              <Car className="h-7 w-7" />
            </div>
          }
        />

        <PageSection className="py-6" delay={0.1}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tafuta yard..."
              className="sm:w-72"
            />
            <span className="text-sm font-medium text-brown-500">
              {filteredYards.length} yard
            </span>
          </div>
        </PageSection>

        {/* Car Yards */}
        <PageSection delay={0.15}>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
            </div>
          ) : (
            <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredYards.map((yard) => (
                <StaggerItem key={yard.id}>
                  <div
                    onClick={() =>
                      setSelectedYard(selectedYard === yard.id ? null : yard.id)
                    }
                    className="cursor-pointer"
                  >
                    <CarYardCard yard={yard} />
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </PageSection>

        {/* Vehicles of selected yard */}
        <AnimatePresence>
          {selectedYardData && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
            >
              <PageSection className="py-8">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-brown-900">
                      Magari ya {selectedYardData.name}
                    </h2>
                    <p className="text-sm text-brown-500">
                      {selectedYardData.vehicles.length} magari yanapatikana
                    </p>
                  </div>
                  <motion.button
                    onClick={() => setSelectedYard(null)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-offWhite text-brown-600 transition-colors hover:bg-brown-900/10"
                  >
                    <X className="h-4 w-4" />
                  </motion.button>
                </div>
                {vehiclesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-gold-500" />
                  </div>
                ) : (
                  <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {selectedYardData.vehicles.map((vehicle) => (
                      <StaggerItem key={vehicle.id}>
                        <VehicleCard vehicle={vehicle} />
                      </StaggerItem>
                    ))}
                  </StaggerGrid>
                )}
              </PageSection>
            </motion.div>
          )}
        </AnimatePresence>

        {filteredYards.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-brown-500">Hakuna yard zilizopatikana.</p>
          </div>
        )}

        <div className="pb-16" />
      </main>
      <Footer />
    </>
  );
}
