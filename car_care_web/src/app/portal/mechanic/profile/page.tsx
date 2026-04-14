"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/portal/form-field";
import { User, Loader2, Save } from "lucide-react";

interface MechanicProfile {
  id: string;
  bio: string;
  specialties: string[];
  hourlyRate: number;
  experienceYears: number;
  user: { name: string; phone: string; email?: string };
}

export default function MechanicProfilePage() {
  const [profile, setProfile] = useState<MechanicProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    bio: "",
    specialties: "",
    hourlyRate: "0",
    experienceYears: "0",
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await api.mechanic.getProfile();
        const profile = data as MechanicProfile;
        setProfile(profile);
        setForm({
          bio: profile.bio || "",
          specialties: (profile.specialties || []).join(", "),
          hourlyRate: String(profile.hourlyRate || 0),
          experienceYears: String(profile.experienceYears || 0),
        });
      } catch {
        // No profile yet
      } finally {
        setIsLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      await api.mechanic.updateProfile({
        bio: form.bio,
        specialties: form.specialties.split(",").map((s) => s.trim()).filter(Boolean),
        hourlyRate: Number(form.hourlyRate),
        experienceYears: Number(form.experienceYears),
      });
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

  if (!profile) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <User className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna wasifu wa fundi bado</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">
            Wasifu Wangu
          </h1>
          <p className="mt-1 text-sm text-brown-600">
            Hariri taarifa za wasifu wako wa fundi
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Hifadhi
        </Button>
      </div>

      {/* Profile Info (read-only) */}
      <div className="rounded-xl bg-white p-6 shadow-card-default">
        <h2 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wide text-brown-500">
          Taarifa za Msingi
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-brown-500">Jina</p>
            <p className="font-medium text-brown-900">{profile.user.name}</p>
          </div>
          <div>
            <p className="text-xs text-brown-500">Simu</p>
            <p className="font-medium text-brown-900">{profile.user.phone}</p>
          </div>
        </div>
      </div>

      {/* Editable Fields */}
      <div className="rounded-xl bg-white p-6 shadow-card-default">
        <h2 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wide text-brown-500">
          Maelezo ya Fundi
        </h2>
        <div className="space-y-4">
          <FormField
            label="Maelezo Binafsi"
            type="textarea"
            value={form.bio}
            onChange={(v) => setForm({ ...form, bio: v })}
            placeholder="Eleza kuhusu uzoefu na ujuzi wako..."
            rows={4}
          />
          <FormField
            label="Utaalamu (tenganisha kwa koma)"
            value={form.specialties}
            onChange={(v) => setForm({ ...form, specialties: v })}
            placeholder="k.m. Engine Repair, Brakes, Electrical"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Bei kwa Saa (TZS)"
              type="number"
              value={form.hourlyRate}
              onChange={(v) => setForm({ ...form, hourlyRate: v })}
              min={0}
            />
            <FormField
              label="Miaka ya Uzoefu"
              type="number"
              value={form.experienceYears}
              onChange={(v) => setForm({ ...form, experienceYears: v })}
              min={0}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
