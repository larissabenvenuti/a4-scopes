"use client";

import type { ReactNode } from "react";

interface CollapsibleProps {
  open: boolean;
  children: ReactNode;
  className?: string;
}

export function Collapsible({
  open,
  children,
  className = "",
}: CollapsibleProps) {
  return (
    <div
      aria-hidden={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-fluid ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      } ${className}`}
    >
      <div
        className={`overflow-hidden transition-[visibility] duration-300 ${
          open ? "visible" : "invisible"
        }`}
      >
        {children}
      </div>
    </div>
  );
}