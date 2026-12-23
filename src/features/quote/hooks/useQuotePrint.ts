"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useReactToPrint } from "react-to-print";

function sanitizeFileSegment(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function buildPdfDocumentTitle(
  quoteNumber: string,
  clientName: string
): string {
  const safeNumber = sanitizeFileSegment(quoteNumber) || "rascunho";
  const safeClient = sanitizeFileSegment(clientName);
  return safeClient
    ? `proposta-${safeNumber}-${safeClient}`
    : `proposta-${safeNumber}`;
}

async function waitForPrintAssets(container: HTMLElement | null): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  if (!container) return;

  const images = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    images.map(async (image) => {
      if (!image.complete) {
        await new Promise<void>((resolve) => {
          image.addEventListener("load", () => resolve(), { once: true });
          image.addEventListener("error", () => resolve(), { once: true });
        });
      }

      if (typeof image.decode === "function") {
        try {
          await image.decode();
        } catch {
          return;
        }
      }
    })
  );
}

interface UseQuotePrintOptions {
  contentRef: RefObject<HTMLDivElement | null>;
  onError?: () => void;
}

export function useQuotePrint({ contentRef, onError }: UseQuotePrintOptions) {
  const [documentTitle, setDocumentTitle] = useState("proposta");
  const [pendingPrintId, setPendingPrintId] = useState(0);
  const [isPreparing, setIsPreparing] = useState(false);
  const handledPrintIdRef = useRef(0);

  const triggerPrint = useReactToPrint({
    contentRef,
    documentTitle,
    onBeforePrint: async () => {
      try {
        await waitForPrintAssets(contentRef.current);
      } finally {
        setIsPreparing(false);
      }
    },
    onPrintError: () => {
      setIsPreparing(false);
      onError?.();
    },
  });

  useEffect(() => {
    if (pendingPrintId === 0 || pendingPrintId === handledPrintIdRef.current) {
      return;
    }
    handledPrintIdRef.current = pendingPrintId;
    triggerPrint();
  }, [pendingPrintId, triggerPrint]);

  const printQuote = useCallback((quoteNumber: string, clientName: string) => {
    setDocumentTitle(buildPdfDocumentTitle(quoteNumber, clientName));
    setIsPreparing(true);
    setPendingPrintId((current) => current + 1);
  }, []);

  return { printQuote, isPreparing };
}