import { Garage, MapMarkerData } from "@/data/types";

const API_BASE = "http://localhost:4000/api/v1";

export interface FetchedMapData {
  markers: MapMarkerData[];
  garages: Garage[];
}

export async function fetchMapData(filter: string): Promise<FetchedMapData> {
  const markers: MapMarkerData[] = [];
  const garages: Garage[] = [];

  const fetches: Promise<void>[] = [];

  if (filter === "all" || filter === "garage") {
    fetches.push(
      fetch(`${API_BASE}/garages?limit=100`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data?.garages) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            json.data.garages.forEach((g: any) => {
              const garage: Garage = {
                id: g.id,
                name: g.name || "",
                type: ((g.type || "general").toLowerCase()) as Garage["type"],
                image: g.coverImageUrl || g.image || "",
                rating: g.rating ?? 0,
                reviewCount: g.reviewCount ?? 0,
                distance: "",
                address: g.address || "",
                phone: g.phone || "",
                isOpen: g.isOpen ?? true,
                openHours: g.openHours || "",
                specialties: Array.isArray(g.specialties)
                  ? g.specialties
                  : [],
                brands: Array.isArray(g.brands) ? g.brands : [],
                coordinates: {
                  lat: g.latitude ?? 0,
                  lng: g.longitude ?? 0,
                },
              };
              garages.push(garage);
              markers.push({
                id: g.id,
                name: garage.name,
                type: "garage",
                coordinates: garage.coordinates,
                rating: garage.rating,
                distance: garage.distance,
                phone: garage.phone,
                isOpen: garage.isOpen,
                subtitle: garage.specialties.join(", "),
              });
            });
          }
        })
        .catch((err) => console.error("Failed to fetch garages:", err)),
    );
  }

  if (filter === "all" || filter === "station") {
    fetches.push(
      fetch(`${API_BASE}/fuel-stations?limit=100`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data?.fuelStations) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            json.data.fuelStations.forEach((s: any) => {
              markers.push({
                id: s.id,
                name: s.name || "",
                type: "station",
                coordinates: {
                  lat: s.latitude ?? 0,
                  lng: s.longitude ?? 0,
                },
                distance: "",
                phone: s.phone || "",
                isOpen: s.isOpen ?? true,
                subtitle: (s.type || "PETROL").toUpperCase(),
              });
            });
          }
        })
        .catch((err) =>
          console.error("Failed to fetch fuel stations:", err),
        ),
    );
  }

  if (filter === "all" || filter === "parking") {
    fetches.push(
      fetch(`${API_BASE}/parking?limit=100`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data?.parkingSpots) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            json.data.parkingSpots.forEach((p: any) => {
              markers.push({
                id: p.id,
                name: p.name || "",
                type: "parking",
                coordinates: {
                  lat: p.latitude ?? 0,
                  lng: p.longitude ?? 0,
                },
                subtitle: `${p.availableSpaces ?? 0} nafasi — ${p.pricePerHour ? `TSh ${Number(p.pricePerHour).toLocaleString()}` : "—"}/saa`,
              });
            });
          }
        })
        .catch((err) => console.error("Failed to fetch parking:", err)),
    );
  }

  await Promise.all(fetches);

  return { markers, garages };
}
