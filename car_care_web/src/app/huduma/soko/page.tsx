"use client";

import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, Store, Loader2 } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageHero } from "@/components/layout/page-hero";
import { PageSection, StaggerGrid, StaggerItem } from "@/components/layout/page-section";
import { SearchInput } from "@/components/ui/search-input";
import { FilterChips } from "@/components/ui/filter-chips";
import { SparePartCard } from "@/components/services/spare-part-card";
import { RatingStars } from "@/components/ui/rating-stars";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";
import { partCategories } from "@/data/mock-spare-parts";
import { SparePart, SparePartDealer } from "@/data/types";

const API_BASE = "http://localhost:4000/api/v1";

export default function SokoPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [spareParts, setSpareParts] = useState<SparePart[]>([]);
  const [sparePartDealers, setSparePartDealers] = useState<SparePartDealer[]>(
    [],
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [partsRes, categoriesRes] = await Promise.all([
          fetch(`${API_BASE}/spare-parts?limit=50`),
          fetch(`${API_BASE}/spare-parts/categories`).catch(() => null),
        ]);

        const partsJson = await partsRes.json();
        if (partsJson.success && partsJson.data?.spareParts) {
          const mapped: SparePart[] = partsJson.data.spareParts.map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (p: any) => ({
              id: p.id,
              name: p.name || "",
              category: p.category || "",
              image: p.imageUrl || p.image || "",
              price: p.price
                ? `TSh ${Number(p.price).toLocaleString()}`
                : "",
              compatibleCars: Array.isArray(p.compatibleCars)
                ? p.compatibleCars
                : [],
              dealer: p.dealer?.name || p.dealerName || "",
              dealerId: p.dealerId || "",
              condition: p.condition || "new",
              inStock: p.inStock ?? true,
            }),
          );
          setSpareParts(mapped);
        }

        // Extract unique dealers from parts if available
        if (partsJson.success && partsJson.data?.spareParts) {
          const dealerMap = new Map<string, SparePartDealer>();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          partsJson.data.spareParts.forEach((p: any) => {
            if (p.dealer && p.dealer.id && !dealerMap.has(p.dealer.id)) {
              dealerMap.set(p.dealer.id, {
                id: p.dealer.id,
                name: p.dealer.name || "",
                location: p.dealer.location || p.dealer.address || "",
                phone: p.dealer.phone || "",
                rating: p.dealer.rating ?? 0,
                partsCount: p.dealer.partsCount ?? 0,
              });
            }
          });
          if (dealerMap.size > 0) {
            setSparePartDealers(Array.from(dealerMap.values()));
          }
        }

        // If categories endpoint returned dealers, use those instead
        if (categoriesRes) {
          const catJson = await categoriesRes.json();
          if (catJson.success && catJson.data?.dealers) {
            const mapped: SparePartDealer[] = catJson.data.dealers.map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (d: any) => ({
                id: d.id,
                name: d.name || "",
                location: d.location || d.address || "",
                phone: d.phone || "",
                rating: d.rating ?? 0,
                partsCount: d.partsCount ?? 0,
              }),
            );
            setSparePartDealers(mapped);
          }
        }
      } catch (err) {
        console.error("Failed to fetch spare parts:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    return spareParts.filter((p) => {
      const matchesCat =
        categoryFilter === "all" || p.category === categoryFilter;
      const matchesSearch =
        !search || p.name.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [search, categoryFilter, spareParts]);

  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <main className="min-h-screen bg-cream">
        <PageHero
          title="Soko la Vipuri"
          subtitle="Spare Parts Marketplace"
          description="Nunua vipuri vya magari — vipya, vilivyotumika, na vilivyofanyiwa kazi. Tafuta kwa kategoria au jina."
          breadcrumbs={[
            { label: "Nyumbani", href: "/" },
            { label: "Huduma", href: "/huduma" },
            { label: "Soko" },
          ]}
          icon={
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/30 text-white">
              <ShoppingBag className="h-7 w-7" />
            </div>
          }
        />

        {/* Dealers */}
        <PageSection className="py-8" delay={0.1}>
          <h2 className="mb-5 font-heading text-xl font-bold text-brown-900">
            Maduka ya Vipuri
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {sparePartDealers.map((dealer, i) => (
              <motion.div
                key={dealer.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 24,
                  delay: 0.15 + i * 0.08,
                }}
              >
                <SpotlightCard className="rounded-xl border border-brown-900/5 bg-white p-5 shadow-card-default transition-all duration-300 hover:shadow-hover-lift">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/10 text-gold-500">
                      <Store className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-heading text-sm font-bold text-brown-900">
                        {dealer.name}
                      </h3>
                      <p className="text-xs text-brown-500">
                        {dealer.location}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <RatingStars rating={dealer.rating} />
                    <span className="text-xs font-medium text-brown-500">
                      {dealer.partsCount} vipuri
                    </span>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </PageSection>

        {/* Filters */}
        <PageSection delay={0.2}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tafuta kipuri..."
              className="sm:w-72"
            />
            <FilterChips
              options={partCategories}
              selected={categoryFilter}
              onChange={setCategoryFilter}
            />
            <span className="text-sm font-medium text-brown-500">
              {filtered.length} vipuri
            </span>
          </div>
        </PageSection>

        {/* Parts grid */}
        <PageSection className="py-8 pb-16" delay={0.25}>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
            </div>
          ) : (
            <>
              <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filtered.map((part) => (
                  <StaggerItem key={part.id}>
                    <SparePartCard part={part} />
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {filtered.length === 0 && (
                <div className="py-16 text-center">
                  <p className="text-brown-500">Hakuna vipuri vilivyopatikana.</p>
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
