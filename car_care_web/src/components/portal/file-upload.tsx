"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X, FileText, Loader2 } from "lucide-react";

interface FileUploadProps {
  onUpload: (file: File) => Promise<void>;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
  description?: string;
}

export function FileUpload({
  onUpload,
  accept = "image/*,.pdf",
  maxSizeMB = 5,
  label = "Pakia Faili",
  description = "Buruta faili hapa au bonyeza kuchagua",
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`Faili kubwa sana. Ukubwa wa juu ni ${maxSizeMB}MB`);
        return;
      }
      setFileName(file.name);
      if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file);
        setPreview(url);
      } else {
        setPreview(null);
      }
      setIsUploading(true);
      try {
        await onUpload(file);
      } catch {
        setError("Imeshindikana kupakia faili");
      } finally {
        setIsUploading(false);
      }
    },
    [onUpload, maxSizeMB],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const clearFile = () => {
    setPreview(null);
    setFileName(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-brown-900">
          {label}
        </label>
      )}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-colors ${
          isDragging
            ? "border-gold-500 bg-gold-500/5"
            : "border-offWhite bg-cream hover:border-gold-500/50"
        }`}
      >
        {isUploading ? (
          <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
        ) : preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="h-24 w-24 rounded-lg object-cover"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearFile();
              }}
              className="absolute -right-2 -top-2 rounded-full bg-error p-1 text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : fileName ? (
          <div className="flex items-center gap-2">
            <FileText className="h-8 w-8 text-gold-500" />
            <span className="text-sm text-brown-700">{fileName}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearFile();
              }}
              className="rounded-full p-1 text-brown-500 hover:bg-offWhite hover:text-error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="h-8 w-8 text-brown-400" />
            <p className="mt-2 text-sm text-brown-600">{description}</p>
            <p className="mt-1 text-xs text-brown-500">
              Ukubwa wa juu: {maxSizeMB}MB
            </p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
        />
      </div>
      {error && (
        <p className="text-xs text-error">{error}</p>
      )}
    </div>
  );
}
