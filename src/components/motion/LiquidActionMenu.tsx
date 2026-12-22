"use client";

import { Plus } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export interface LiquidActionItem {
  id: string;
  label: string;
  icon: ReactNode;
  onSelect: () => void;
}

interface LiquidActionMenuProps {
  items: LiquidActionItem[];
  ariaLabel?: string;
  className?: string;
}

const STEP_PX = 56;

export function LiquidActionMenu({
  items,
  ariaLabel = "Ações rápidas",
  className = "",
}: LiquidActionMenuProps) {
  const [open, setOpen] = useState(false);
  const rawId = useId();
  const filterId = `liquid-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const backdropHeight = (items.length + 1) * STEP_PX + 16;

  return (
    <div
      ref={rootRef}
      className={`fixed right-5 bottom-5 z-40 print:hidden ${className}`}
    >
      <svg aria-hidden="true" className="pointer-events-none fixed h-0 w-0">
        <defs>
          <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      <div className="relative h-12 w-12">
        <div
          aria-hidden="true"
          style={{
            height: backdropHeight,
            width: 64,
            filter: `url(#${filterId})`,
          }}
          className="pointer-events-none absolute -right-2 -bottom-2"
        >
          <div className="absolute right-2 bottom-2 h-12 w-12 rounded-full bg-blue-700" />
          {items.map((item, index) => {
            const offsetY = (index + 1) * STEP_PX;
            const delayMs = open
              ? index * 40
              : (items.length - 1 - index) * 28;
            return (
              <div
                key={item.id}
                style={{
                  transform: `translateY(${open ? -offsetY : 0}px) scale(${
                    open ? 1 : 0.6
                  })`,
                  transitionDelay: `${delayMs}ms`,
                }}
                className="absolute right-[10px] bottom-[10px] h-11 w-11 rounded-full bg-blue-700 transition-transform duration-500 ease-spring"
              />
            );
          })}
        </div>

        <div
          role="menu"
          aria-label={ariaLabel}
          className="pointer-events-none absolute inset-0"
        >
          {items.map((item, index) => {
            const offsetY = (index + 1) * STEP_PX;
            const delayMs = open
              ? index * 40
              : (items.length - 1 - index) * 28;

            return (
              <div
                key={item.id}
                style={{
                  transform: `translateY(${open ? -offsetY : 0}px)`,
                  transitionDelay: `${delayMs}ms`,
                }}
                className={`absolute right-0.5 bottom-0.5 flex items-center gap-2.5 transition-transform duration-500 ease-spring ${
                  open ? "pointer-events-auto" : "pointer-events-none"
                }`}
              >
                <span
                  style={{ transitionDelay: `${open ? delayMs + 40 : 0}ms` }}
                  className={`whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 shadow-sm transition-[opacity,transform] duration-200 ease-fluid ${
                    open
                      ? "translate-x-0 opacity-100"
                      : "translate-x-2 opacity-0"
                  }`}
                >
                  {item.label}
                </span>

                <button
                  type="button"
                  role="menuitem"
                  tabIndex={open ? 0 : -1}
                  aria-label={item.label}
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                  style={{ transitionDelay: `${delayMs}ms` }}
                  className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent text-white transition-[opacity,transform] duration-300 ease-spring hover:bg-white/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 ${
                    open ? "scale-100 opacity-100" : "scale-75 opacity-0"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center [&>svg]:h-[18px] [&>svg]:w-[18px] [&>svg]:stroke-[1.75]">
                    {item.icon}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={open ? "Fechar ações rápidas" : "Abrir ações rápidas"}
          onClick={() => setOpen((current) => !current)}
          className="relative z-10 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-blue-700 text-white shadow-md transition-transform duration-300 ease-spring hover:bg-blue-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
        >
          <Plus
            className={`h-5 w-5 transition-transform duration-300 ease-spring ${
              open ? "rotate-45" : "rotate-0"
            }`}
            strokeWidth={2}
          />
        </button>
      </div>
    </div>
  );
}