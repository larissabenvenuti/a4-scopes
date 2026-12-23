const LOGO_STORAGE_KEY = "a4-scopes:logos:v1";

interface LogoStorageEnvelope {
  version: 1;
  data: Record<string, string>;
}

type LogoListener = () => void;

let memoryLogos = new Map<string, string>();
let isHydrated = false;
const listeners = new Set<LogoListener>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function isValidImageDataUrl(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("data:image/");
}

function parseEnvelope(raw: string | null): Map<string, string> {
  const result = new Map<string, string>();
  if (!raw) return result;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("version" in parsed) ||
      !("data" in parsed)
    ) {
      return result;
    }

    const envelope = parsed as Partial<LogoStorageEnvelope>;
    if (
      envelope.version !== 1 ||
      typeof envelope.data !== "object" ||
      envelope.data === null ||
      Array.isArray(envelope.data)
    ) {
      return result;
    }

    for (const [logoId, value] of Object.entries(envelope.data)) {
      if (isValidImageDataUrl(value)) {
        result.set(logoId, value);
      }
    }
  } catch {
    return result;
  }

  return result;
}

function persist(): boolean {
  if (typeof window === "undefined") return false;

  try {
    const envelope: LogoStorageEnvelope = {
      version: 1,
      data: Object.fromEntries(memoryLogos),
    };
    window.localStorage.setItem(LOGO_STORAGE_KEY, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

export function hydrateLogos(): void {
  if (isHydrated || typeof window === "undefined") return;
  isHydrated = true;

  try {
    const stored = parseEnvelope(window.localStorage.getItem(LOGO_STORAGE_KEY));
    if (stored.size === 0) return;

    const merged = new Map(stored);
    for (const [logoId, dataUrl] of memoryLogos) {
      merged.set(logoId, dataUrl);
    }
    memoryLogos = merged;
    emit();
  } catch {
    return;
  }
}

export function saveLogo(
  logoId: string,
  dataUrl: string
): { persisted: boolean } {
  if (!logoId || !isValidImageDataUrl(dataUrl)) {
    return { persisted: false };
  }

  memoryLogos.set(logoId, dataUrl);
  const persisted = persist();
  emit();
  return { persisted };
}

export function removeLogo(logoId: string): void {
  if (!memoryLogos.delete(logoId)) return;
  persist();
  emit();
}

export function getLogoSnapshot(logoId: string | null): string | null {
  if (!logoId) return null;
  return memoryLogos.get(logoId) ?? null;
}

export function getServerLogoSnapshot(): string | null {
  return null;
}

export function subscribeLogos(listener: LogoListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}