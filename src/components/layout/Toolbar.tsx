import { FileText } from "lucide-react";
import type { ReactNode } from "react";

interface ToolbarProps {
  meta?: ReactNode;
  actions?: ReactNode;
}

export function Toolbar({ meta, actions }: ToolbarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex items-center gap-2 text-zinc-900">
          <FileText className="h-5 w-5 text-blue-700" strokeWidth={1.75} />
          <span className="text-sm font-semibold tracking-tight">a4-scopes</span>
        </div>
        {meta ? (
          <>
            <span className="hidden h-4 w-px bg-zinc-200 sm:block" />
            <div className="hidden min-w-0 sm:block">{meta}</div>
          </>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}