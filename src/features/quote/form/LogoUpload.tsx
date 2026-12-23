"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, ImagePlus, Trash2, Upload } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import {
  LOGO_ALLOWED_MIME_TYPES,
  processLogoFile,
} from "@/lib/imageCompressor";
import { removeLogo, saveLogo } from "@/lib/logoStorage";
import { createId } from "../defaults";
import type { QuoteInput } from "../quote.schema";
import { useLogoDataUrl } from "../hooks/useLogoDataUrl";

const acceptTypes = LOGO_ALLOWED_MIME_TYPES.join(",");

export function LogoUpload() {
  const { control, setValue } = useFormContext<QuoteInput>();
  const logoId = useWatch({ control, name: "emitter.logoId" }) ?? null;
  const logoDataUrl = useLogoDataUrl(logoId);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [notice, setNotice] = useState<{
    type: "error" | "warning";
    message: string;
  } | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file || isProcessing) return;

    setIsProcessing(true);
    setNotice(null);

    try {
      const result = await processLogoFile(file);
      if (!result.ok) {
        setNotice({ type: "error", message: result.error });
        return;
      }

      const previousLogoId = logoId;
      const nextLogoId = createId("logo");
      const { persisted } = saveLogo(nextLogoId, result.dataUrl);

      setValue("emitter.logoId", nextLogoId, { shouldDirty: true });

      if (previousLogoId && previousLogoId !== nextLogoId) {
        removeLogo(previousLogoId);
      }

      if (!persisted) {
        setNotice({
          type: "warning",
          message:
            "Logotipo aplicado nesta sessão, mas o armazenamento do navegador está cheio.",
        });
      }
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    void handleFile(file);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const handleRemove = () => {
    if (logoId) {
      removeLogo(logoId);
    }
    setValue("emitter.logoId", null, { shouldDirty: true });
    setNotice(null);
  };

  const openPicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-zinc-700">
        Logotipo (opcional)
      </span>

      <input
        ref={fileInputRef}
        type="file"
        accept={acceptTypes}
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Selecionar logotipo"
      />

      {logoDataUrl ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
          <div className="flex h-12 max-w-[160px] items-center justify-start">
            <img
              src={logoDataUrl}
              alt="Pré-visualização do logotipo"
              className="max-h-12 max-w-[160px] object-contain object-left"
            />
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={isProcessing}
              onClick={openPicker}
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
              Trocar
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={isProcessing}
              aria-label="Remover logotipo"
              onClick={handleRemove}
              className="h-8 w-8 px-0"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex items-center justify-between gap-3 rounded-xl border border-dashed p-3 transition-colors duration-200 ease-fluid ${
            isDragging
              ? "border-blue-600 bg-blue-50/60"
              : "border-zinc-300 bg-zinc-50/50 hover:border-zinc-400"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-zinc-500 ring-1 ring-zinc-200">
              <ImagePlus className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-700">
                {isProcessing
                  ? "Processando imagem..."
                  : "Arraste ou envie seu logo"}
              </p>
              <p className="text-[11px] text-zinc-500">
                PNG, JPG, WebP ou SVG
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={isProcessing}
            aria-busy={isProcessing}
            onClick={openPicker}
          >
            Enviar
          </Button>
        </div>
      )}

      {notice ? (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-1.5 text-xs ${
            notice.type === "error" ? "text-red-700" : "text-amber-700"
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span>{notice.message}</span>
        </p>
      ) : null}
    </div>
  );
}