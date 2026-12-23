export const LOGO_ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
] as const;

export const LOGO_MAX_RASTER_BYTES = 5 * 1024 * 1024;
export const LOGO_MAX_SVG_BYTES = 200 * 1024;
export const LOGO_MAX_DIMENSION_PX = 400;

export type LogoValidationResult =
  | { ok: true }
  | { ok: false; error: string };

export type ProcessedLogoResult =
  | { ok: true; dataUrl: string; byteSize: number; mimeType: string }
  | { ok: false; error: string };

const allowedTypesSet = new Set<string>(LOGO_ALLOWED_MIME_TYPES);

export function validateLogoFile(
  file: Pick<File, "type" | "size">
): LogoValidationResult {
  if (!allowedTypesSet.has(file.type)) {
    return {
      ok: false,
      error: "Formato não suportado. Use PNG, JPG, WebP ou SVG.",
    };
  }

  if (file.type === "image/svg+xml" && file.size > LOGO_MAX_SVG_BYTES) {
    return {
      ok: false,
      error: "O arquivo SVG deve ter no máximo 200 KB.",
    };
  }

  if (file.size > LOGO_MAX_RASTER_BYTES) {
    return {
      ok: false,
      error: "A imagem deve ter no máximo 5 MB.",
    };
  }

  if (file.size === 0) {
    return {
      ok: false,
      error: "O arquivo selecionado está vazio.",
    };
  }

  return { ok: true };
}

function calculateContainedSize(
  width: number,
  height: number,
  maxDimension: number
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }
  const scale = Math.min(maxDimension / width, maxDimension / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIndex = dataUrl.indexOf(",");
  if (commaIndex === -1) return 0;
  const base64 = dataUrl.slice(commaIndex + 1);
  return Math.round((base64.length * 3) / 4);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }
      reject(new Error("Falha ao ler o arquivo."));
    };
    reader.onerror = () => reject(new Error("Falha ao ler o arquivo."));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível carregar a imagem."));
    image.src = src;
  });
}

export async function processLogoFile(file: File): Promise<ProcessedLogoResult> {
  const validation = validateLogoFile(file);
  if (!validation.ok) {
    return validation;
  }

  if (file.type === "image/svg+xml") {
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (!dataUrl.startsWith("data:image/svg+xml")) {
        return {
          ok: false,
          error: "O arquivo SVG enviado é inválido.",
        };
      }
      return {
        ok: true,
        dataUrl,
        byteSize: estimateDataUrlBytes(dataUrl),
        mimeType: "image/svg+xml",
      };
    } catch {
      return {
        ok: false,
        error: "Não foi possível ler o arquivo SVG.",
      };
    }
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await loadImageElement(objectUrl);
    if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
      return {
        ok: false,
        error: "Dimensões de imagem inválidas.",
      };
    }

    const { width, height } = calculateContainedSize(
      image.naturalWidth,
      image.naturalHeight,
      LOGO_MAX_DIMENSION_PX
    );

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      return {
        ok: false,
        error: "Seu navegador não conseguiu processar a imagem.",
      };
    }

    context.drawImage(image, 0, 0, width, height);

    const webpDataUrl = canvas.toDataURL("image/webp", 0.86);
    const dataUrl = webpDataUrl.startsWith("data:image/webp")
      ? webpDataUrl
      : canvas.toDataURL("image/png");
    const mimeType = dataUrl.startsWith("data:image/webp")
      ? "image/webp"
      : "image/png";

    return {
      ok: true,
      dataUrl,
      byteSize: estimateDataUrlBytes(dataUrl),
      mimeType,
    };
  } catch {
    return {
      ok: false,
      error: "Não foi possível processar a imagem enviada.",
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}