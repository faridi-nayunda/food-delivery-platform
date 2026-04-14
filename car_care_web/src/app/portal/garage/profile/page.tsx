"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { FormField } from "@/components/portal/form-field";
import { Button } from "@/components/ui/button";
import { Warehouse, Loader2, Save } from "lucide-react";

interface GarageProfile {
  id: string;
  name: string;
  address: string;
  phone: string;
  description: string;
  openingHours: string;
  services: string[];
}

export default function GarageProfilePage() {
  const [garage, setGarage] = useState<GarageProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    description: "",
    openingHours: "",
  });

  useEffect(() => {
    async function fetchGarage() {
      try {
        const data = await api.garages.getMyGarages();
        if (data.data.length > 0) {
          const g = data.data[0] as GarageProfile;
          setGarage(g);
          setForm({
            name: g.name || "",
            address: g.address || "",
            phone: g.phone || "",
            description: g.description || "",
            openingHours: g.openingHours || "",
          });
        }
      } catch {
        // Error
      } finally {
        setIsLoading(false);
      }
    }
    fetchGarage();
  }, []);

  const handleSave = async () => {
    if (!garage) return;
    setIsSaving(true);
    setSaved(false);
    try {
      await api.garages.updateGarage(garage.id, form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      </div>
    );
  }

  if (!garage) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <Warehouse className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna karakana iliyounganishwa</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Wasifu wa Karakana</h1>
          <p className="mt-1 text-sm text-brown-600">Hariri taarifa za karakana yako</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm text-success">Imehifadhiwa!</span>}
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Hifadhi
          </Button>
        </div>
      </div>

      <div className="rounded-xl bg-white p-6 shadow-card-default">
        <h2 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wide text-brown-500">
          Taarifa za Karakana
        </h2>
        <div className="space-y-4">
          <FormField
            label="Jina la Karakana"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            placeholder="k.m. Car Care Garage"
            required
          />
          <FormField
            label="Anwani"
            value={form.address}
            onChange={(v) => setForm({ ...form, address: v })}
            placeholder="Anwani kamili ya karakana"
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Simu"
              type="tel"
              value={form.phone}
              onChange={(v) => setForm({ ...form, phone: v })}
              placeholder="+255..."
            />
            <FormField
              label="Masaa ya Kufungua"
              value={form.openingHours}
              onChange={(v) => setForm({ ...form, openingHours: v })}
              placeholder="k.m. 8:00 - 18:00"
            />
          </div>
          <FormField
            label="Maelezo"
            type="textarea"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
            placeholder="Eleza kuhusu karakana yako..."
            rows={4}
          />
        </div>
      </div>
    </div>
  );
}
