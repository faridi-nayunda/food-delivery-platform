"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Map, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Header } from "@/components/layout/header";
import { MapContainerWrapper } from "@/components/map/map-container";
import { MapSidebar } from "@/components/map/map-sidebar";
import { GarageCard } from "@/components/services/garage-card";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";
import { Garage, MapMarkerData } from "@/data/types";
import { fetchMapData } from "@/lib/build-markers";

const serviceTypeOptions = [
  { value: "all", label: "Zote" },
  { value: "garage", label: "Gereji" },
  { value: "station", label: "Vituo" },
  { value: "parking", label: "Parking" },
];

export default function RamaniPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showSheet, setShowSheet] = useState(false);
  const [allMarkers, setAllMarkers] = useState<MapMarkerData[]>([]);
  const [garages, setGarages] = useState<Garage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await fetchMapData(filter);
        if (!cancelled) {
          setAllMarkers(data.markers);
          setGarages(data.garages);
        }
      } catch (err) {
        console.error("Failed to fetch map data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [filter]);

  const markers = useMemo(() => {
    if (!search) return allMarkers;
    return allMarkers.filter((m) =>
      m.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [allMarkers, search]);

  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <div className="flex h-screen flex-col pt-16">
        {/* Desktop: sidebar + map */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar — hidden on mobile */}
          <motion.div
            className="hidden w-[380px] flex-shrink-0 border-r border-offWhite bg-white md:block"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
          >
            <MapSidebar
              title="Ramani ya Huduma"
              searchValue={search}
              onSearchChange={setSearch}
              searchPlaceholder="Tafuta huduma..."
              filterOptions={serviceTypeOptions}
              selectedFilter={filter}
              onFilterChange={setFilter}
              resultCount={markers.length}
            >
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-gold-500" />
                </div>
              ) : (
                markers.map((m) => {
                  const garage = garages.find((g) => g.id === m.id);
                  if (garage) {
                    return (
                      <GarageCard key={m.id} garage={garage} variant="list" />
                    );
                  }
                  return (
                    <div
                      key={m.id}
                      className="rounded-lg border border-brown-900/5 bg-offWhite p-3 transition-colors hover:bg-gold-500/5"
                    >
                      <p className="font-heading text-sm font-bold text-brown-900">
                        {m.name}
                      </p>
                      {m.subtitle && (
                        <p className="text-xs text-brown-600">{m.subtitle}</p>
                      )}
                    </div>
                  );
                })
              )}
            </MapSidebar>
          </motion.div>

          {/* Map */}
          <div className="relative isolate flex-1">
            <MapContainerWrapper markers={markers} zoom={12} />

            {/* Mobile: filter pills overlay */}
            <div className="absolute left-4 right-4 top-4 z-[400] flex gap-2 overflow-x-auto md:hidden">
              {serviceTypeOptions.map((opt) => (
                <motion.button
                  key={opt.value}
                  onClick={() => setFilter(opt.value)}
                  whileTap={{ scale: 0.95 }}
                  className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-medium shadow-lg transition-colors ${
                    filter === opt.value
                      ? "bg-gold-500 text-white"
                      : "bg-white text-brown-700"
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>

            {/* Mobile: bottom sheet toggle */}
            <motion.button
              onClick={() => setShowSheet(!showSheet)}
              whileTap={{ scale: 0.95 }}
              className="absolute bottom-4 left-1/2 z-[400] flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 py-2.5 font-heading text-sm font-semibold text-brown-900 shadow-dramatic md:hidden"
            >
              <Map className="h-4 w-4 text-gold-500" />
              {markers.length} matokeo
              {showSheet ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </motion.button>

            {/* Mobile: bottom sheet */}
            <AnimatePresence>
              {showSheet && (
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 35,
                  }}
                  className="absolute bottom-16 left-0 right-0 z-[400] max-h-[50vh] overflow-y-auto rounded-t-2xl bg-white p-4 shadow-dramatic md:hidden"
                >
                  <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-brown-900/10" />
                  <div className="space-y-3">
                    {markers.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border border-brown-900/5 bg-offWhite p-3.5 transition-colors hover:bg-gold-500/5"
                      >
                        <p className="font-heading text-sm font-bold text-brown-900">
                          {m.name}
                        </p>
                        {m.subtitle && (
                          <p className="text-xs text-brown-600">
                            {m.subtitle}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
