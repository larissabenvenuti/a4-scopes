"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { A4Document } from "./A4Document";

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

interface PreviewPaneProps {
  documentRef?: RefObject<HTMLDivElement | null>;
}

export function PreviewPane({ documentRef }: PreviewPaneProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const internalSheetRef = useRef<HTMLDivElement>(null);
  const sheetRef = documentRef ?? internalSheetRef;
  const [scale, setScale] = useState(1);
  const [docHeight, setDocHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const viewport = viewportRef.current;
    const sheet = sheetRef.current;
    if (!viewport || !sheet) return;

    const updateLayout = () => {
      const availableWidth = viewport.clientWidth;
      const nextScale =
        availableWidth > 0
          ? Math.min(1, Math.max(0.32, availableWidth / A4_WIDTH_PX))
          : 1;
      setScale(nextScale);
      setDocHeight(sheet.offsetHeight || A4_HEIGHT_PX);
    };

    updateLayout();

    const observer = new ResizeObserver(updateLayout);
    observer.observe(viewport);
    observer.observe(sheet);

    return () => observer.disconnect();
  }, [sheetRef]);

  const pageCount = Math.max(1, Math.ceil(docHeight / A4_HEIGHT_PX));
  const pageBreakLines = Array.from(
    { length: Math.max(0, pageCount - 1) },
    (_, index) => (index + 1) * A4_HEIGHT_PX
  );

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 lg:p-8">
      <p className="mb-3 text-center text-[11px] text-zinc-500 print:hidden">
        Para um PDF limpo, desmarque cabeçalhos e rodapés e ative gráficos de
        segundo plano no diálogo de impressão.
      </p>

      <div ref={viewportRef} className="flex w-full justify-center">
        <div
          style={{
            width: Math.round(A4_WIDTH_PX * scale),
            height: Math.round(docHeight * scale),
          }}
          className="relative shrink-0"
        >
          <div
            style={{
              width: A4_WIDTH_PX,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
            className="relative bg-white shadow-lg ring-1 ring-zinc-900/5"
          >
            <A4Document ref={sheetRef} />

            {pageBreakLines.map((offsetY, index) => (
              <div
                key={offsetY}
                aria-hidden="true"
                style={{ top: offsetY }}
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-blue-400/80 print:hidden"
              >
                <span className="absolute right-3 -top-2.5 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 ring-1 ring-blue-200">
                  Quebra aproximada — página {index + 2}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}