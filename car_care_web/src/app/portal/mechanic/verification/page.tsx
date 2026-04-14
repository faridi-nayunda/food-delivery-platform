"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatusBadge } from "@/components/portal/status-badge";
import { FileUpload } from "@/components/portal/file-upload";
import { Button } from "@/components/ui/button";
import { FileCheck, Loader2, CheckCircle, Clock, XCircle } from "lucide-react";

interface VerificationStatus {
  id: string;
  status: string;
  documents: string[];
  notes?: string;
  createdAt: string;
}

const requiredDocs = [
  { key: "id_card", label: "Kitambulisho cha Taifa (NIDA)" },
  { key: "certificate", label: "Cheti cha Ufundi" },
  { key: "license", label: "Leseni ya Kazi" },
];

export default function MechanicVerificationPage() {
  const [verification, setVerification] = useState<VerificationStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, string>>({});

  useEffect(() => {
    async function fetchVerification() {
      try {
        const { data } = await api.owner.getMyVerifications();
        const latest = Array.isArray(data) ? (data[0] as VerificationStatus | undefined) : null;
        if (latest) setVerification(latest);
      } catch {
        // No verification yet
      } finally {
        setIsLoading(false);
      }
    }
    fetchVerification();
  }, []);

  const handleUpload = async (key: string, file: File) => {
    const { path } = await api.uploads.uploadDocument(file);
    setUploadedDocs((prev) => ({ ...prev, [key]: path }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await api.owner.submitVerification({
        documents: Object.values(uploadedDocs),
        type: "MECHANIC",
      });
      // Refetch
      const { data } = await api.owner.getMyVerifications();
      const latest = Array.isArray(data) ? (data[0] as VerificationStatus | undefined) : null;
      if (latest) setVerification(latest);
    } catch {
      // Error
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      </div>
    );
  }

  const statusIcon = {
    PENDING: <Clock className="h-8 w-8 text-warning" />,
    APPROVED: <CheckCircle className="h-8 w-8 text-success" />,
    REJECTED: <XCircle className="h-8 w-8 text-error" />,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Uthibitisho
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Wasilisha nyaraka ili kuthibitisha akaunti yako
        </p>
      </div>

      {/* Current Status */}
      {verification && (
        <div className="rounded-xl bg-white p-6 shadow-card-default">
          <div className="flex items-center gap-4">
            {statusIcon[verification.status as keyof typeof statusIcon] || (
              <FileCheck className="h-8 w-8 text-brown-400" />
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-lg font-semibold text-brown-900">
                  Hali ya Uthibitisho
                </h2>
                <StatusBadge status={verification.status} size="md" />
              </div>
              <p className="mt-1 text-sm text-brown-600">
                {verification.status === "PENDING" &&
                  "Maombi yako yanapitiwa. Tutakujulisha."}
                {verification.status === "APPROVED" &&
                  "Akaunti yako imethibitishwa."}
                {verification.status === "REJECTED" &&
                  `Imekataliwa: ${verification.notes || "Tafadhali wasilisha upya."}`}
              </p>
              <p className="mt-1 text-xs text-brown-500">
                Imewasilishwa:{" "}
                {new Date(verification.createdAt).toLocaleDateString("sw-TZ", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Upload Documents */}
      {(!verification || verification.status === "REJECTED") && (
        <div className="rounded-xl bg-white p-6 shadow-card-default">
          <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
            Nyaraka Zinazohitajika
          </h2>
          <div className="space-y-6">
            {requiredDocs.map((doc) => (
              <div key={doc.key}>
                <FileUpload
                  label={doc.label}
                  onUpload={(file) => handleUpload(doc.key, file)}
                  accept="image/*,.pdf"
                  maxSizeMB={5}
                />
                {uploadedDocs[doc.key] && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-success">
                    <CheckCircle className="h-3 w-3" />
                    Imepakiwa
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-offWhite pt-4">
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || Object.keys(uploadedDocs).length < requiredDocs.length}
              fullWidth
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Wasilisha Maombi
            </Button>
            {Object.keys(uploadedDocs).length < requiredDocs.length && (
              <p className="mt-2 text-center text-xs text-brown-500">
                Pakia nyaraka zote {requiredDocs.length} ili kuwasilisha
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
