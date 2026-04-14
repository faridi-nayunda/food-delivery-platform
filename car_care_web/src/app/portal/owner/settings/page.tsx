"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { FormField } from "@/components/portal/form-field";
import { Button } from "@/components/ui/button";
import { Settings, Loader2, Save } from "lucide-react";

export default function OwnerSettingsPage() {
  const { user, refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    language: "sw",
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await api.auth.getMe();
        const profile = data.data as Record<string, string>;
        setForm({
          name: profile.name || "",
          email: profile.email || "",
          language: profile.language || "sw",
        });
      } catch {
        if (user) {
          setForm({ name: user.name || "", email: "", language: "sw" });
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setSaved(false);
    try {
      await api.auth.updateProfile({
        name: form.name,
        email: form.email || undefined,
        language: form.language,
      });
      await refreshUser();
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Mipangilio</h1>
          <p className="mt-1 text-sm text-brown-600">Hariri taarifa za akaunti yako</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="text-sm text-success">Imehifadhiwa!</span>
          )}
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Hifadhi
          </Button>
        </div>
      </div>

      {/* Account Info */}
      <div className="rounded-xl bg-white p-6 shadow-card-default">
        <h2 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wide text-brown-500">
          Taarifa za Akaunti
        </h2>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs text-brown-500">Simu</p>
              <p className="text-sm font-medium text-brown-900">{user?.phone}</p>
            </div>
            <div>
              <p className="mb-1 text-xs text-brown-500">Jukumu</p>
              <p className="text-sm font-medium text-brown-900">Mmiliki wa Gari</p>
            </div>
          </div>
        </div>
      </div>

      {/* Editable Fields */}
      <div className="rounded-xl bg-white p-6 shadow-card-default">
        <h2 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wide text-brown-500">
          Maelezo ya Kibinafsi
        </h2>
        <div className="space-y-4">
          <FormField
            label="Jina Kamili"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            placeholder="Ingiza jina lako"
            required
          />
          <FormField
            label="Barua Pepe"
            type="email"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
            placeholder="email@mfano.com"
          />
          <FormField
            label="Lugha"
            type="select"
            value={form.language}
            onChange={(v) => setForm({ ...form, language: v })}
            options={[
              { value: "sw", label: "Kiswahili" },
              { value: "en", label: "English" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
