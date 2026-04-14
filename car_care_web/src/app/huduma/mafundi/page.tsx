"use client";

import { useState, useMemo, useEffect } from "react";
import { User, Loader2 } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageHero } from "@/components/layout/page-hero";
import { PageSection, StaggerGrid, StaggerItem } from "@/components/layout/page-section";
import { SearchInput } from "@/components/ui/search-input";
import { FilterChips } from "@/components/ui/filter-chips";
import { MechanicCard } from "@/components/services/mechanic-card";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";
import { mechanicSpecialties } from "@/data/mock-mechanics";
import { Mechanic } from "@/data/types";

const API_BASE = "http://localhost:4000/api/v1";

export default function MafundiPage() {
  const [search, setSearch] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("all");
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMechanics() {
      try {
        const res = await fetch(`${API_BASE}/mechanics?limit=50`);
        const json = await res.json();
        if (json.success && json.data?.mechanics) {
          const mapped: Mechanic[] = json.data.mechanics.map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (m: any) => ({
              id: m.id,
              name: m.user?.name || m.name || "",
              image: m.user?.avatarUrl || m.coverImageUrl || "",
              rating: m.rating ?? 0,
              reviewCount: m.reviewCount ?? 0,
              specialties: Array.isArray(m.specialties) ? m.specialties : [],
              brands: Array.isArray(m.brands) ? m.brands : [],
              experience: m.experienceYears
                ? `Miaka ${m.experienceYears}`
                : "",
              phone: m.user?.phone || m.phone || "",
              isAvailable: m.isAvailable ?? true,
              homeVisit: m.comesToHome ?? false,
              hourlyRate: m.hourlyRate
                ? `TSh ${Number(m.hourlyRate).toLocaleString()}/saa`
                : "",
              location: m.location || m.address || "",
            }),
          );
          setMechanics(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch mechanics:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchMechanics();
  }, []);

  const filtered = useMemo(() => {
    return mechanics.filter((m) => {
      const matchesSpecialty =
        specialtyFilter === "all" ||
        m.specialties.some((s) => s === specialtyFilter);
      const matchesSearch =
        !search || m.name.toLowerCase().includes(search.toLowerCase());
      return matchesSpecialty && matchesSearch;
    });
  }, [search, specialtyFilter, mechanics]);

  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <main className="min-h-screen bg-cream">
        <PageHero
          title="Mafundi"
          subtitle="Mechanics Directory"
          description="Pata mafundi wenye uzoefu na ujuzi wa aina mbalimbali. Wapo wanaokuja nyumbani kwako."
          breadcrumbs={[
            { label: "Nyumbani", href: "/" },
            { label: "Huduma", href: "/huduma" },
            { label: "Mafundi" },
          ]}
          icon={
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-info/30 text-white">
              <User className="h-7 w-7" />
            </div>
          }
        />

        <PageSection className="py-6" delay={0.1}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tafuta fundi..."
              className="sm:w-72"
            />
            <FilterChips
              options={mechanicSpecialties}
              selected={specialtyFilter}
              onChange={setSpecialtyFilter}
            />
            <span className="text-sm font-medium text-brown-500">
              {filtered.length} mafundi
            </span>
          </div>
        </PageSection>

        <PageSection className="pb-16" delay={0.15}>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
            </div>
          ) : (
            <>
              <StaggerGrid className="grid gap-5 lg:grid-cols-2">
                {filtered.map((mechanic) => (
                  <StaggerItem key={mechanic.id}>
                    <MechanicCard mechanic={mechanic} />
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {filtered.length === 0 && (
                <div className="py-16 text-center">
                  <p className="text-brown-500">Hakuna mafundi waliopatikana.</p>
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
