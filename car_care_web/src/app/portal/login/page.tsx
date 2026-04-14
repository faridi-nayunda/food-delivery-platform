"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Car, Mail, KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const roleRedirects: Record<string, string> = {
  SUPER_ADMIN: "/portal/admin",
  ADMIN: "/portal/admin",
  CAR_OWNER: "/portal/owner",
  GARAGE_OWNER: "/portal/garage",
  YARD_OWNER: "/portal/yard",
  MECHANIC: "/portal/mechanic",
};

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already logged in
  if (user) {
    const redirectPath = roleRedirects[user.role] || "/portal/admin";
    router.replace(redirectPath);
    return null;
  }

  const handleLogin = async () => {
    if (!email.trim()) {
      setError("Tafadhali ingiza barua pepe");
      return;
    }
    if (!password.trim()) {
      setError("Tafadhali ingiza neno la siri");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      await login(email, password);
      // After login, user state is set via fetchUser in auth context
      // Wait briefly for user to be set, then redirect
      setTimeout(() => {
        window.location.href = "/portal/admin";
      }, 100);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Jina la mtumiaji au neno la siri si sahihi";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brown-900 shadow-lg">
            <Car className="h-9 w-9 text-gold-500" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-brown-900">
            Car Care TZ
          </h1>
          <p className="mt-1 text-sm text-brown-600">
            Ingia kwenye Akaunti Yako
          </p>
        </div>

        {/* Card */}
        <div className="rounded-xl bg-white p-6 shadow-card-default sm:p-8">
          {error && (
            <div className="mb-4 rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Barua Pepe
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-4 w-4 text-brown-500" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="barua@mfano.com"
                  className="w-full rounded-lg border border-offWhite bg-cream py-3 pl-10 pr-4 text-sm text-brown-900 placeholder-brown-500 transition-colors focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Neno la Siri
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <KeyRound className="h-4 w-4 text-brown-500" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingiza neno la siri"
                  className="w-full rounded-lg border border-offWhite bg-cream py-3 pl-10 pr-4 text-sm text-brown-900 placeholder-brown-500 transition-colors focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
              </div>
            </div>

            <Button
              fullWidth
              onClick={handleLogin}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Ingia
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
