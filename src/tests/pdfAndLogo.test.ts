import {
  LOGO_MAX_RASTER_BYTES,
  LOGO_MAX_SVG_BYTES,
  validateLogoFile,
} from "@/lib/imageCompressor";
import { buildPdfDocumentTitle } from "@/features/quote/hooks/useQuotePrint";

describe("buildPdfDocumentTitle", () => {
  it("monta nome sanitizado com número e cliente", () => {
    expect(buildPdfDocumentTitle("PROP-0001", "Café & Soluções Ltda.")).toBe(
      "proposta-PROP-0001-Cafe-Solucoes-Ltda"
    );
  });

  it("usa fallback quando número ou cliente estão vazios", () => {
    expect(buildPdfDocumentTitle("   ", "")).toBe("proposta-rascunho");
    expect(buildPdfDocumentTitle("PROP-42", "   ")).toBe("proposta-PROP-42");
  });
});

describe("validateLogoFile", () => {
  it("aceita PNG, JPG, WebP e SVG dentro do limite", () => {
    expect(validateLogoFile({ type: "image/png", size: 1024 })).toEqual({
      ok: true,
    });
    expect(validateLogoFile({ type: "image/jpeg", size: 2048 })).toEqual({
      ok: true,
    });
    expect(validateLogoFile({ type: "image/webp", size: 4096 })).toEqual({
      ok: true,
    });
    expect(validateLogoFile({ type: "image/svg+xml", size: 1200 })).toEqual({
      ok: true,
    });
  });

  it("rejeita formatos não suportados e arquivos vazios", () => {
    expect(validateLogoFile({ type: "image/gif", size: 1024 }).ok).toBe(false);
    expect(validateLogoFile({ type: "image/png", size: 0 }).ok).toBe(false);
  });

  it("rejeita SVG acima de 200 KB e imagem raster acima de 5 MB", () => {
    expect(
      validateLogoFile({
        type: "image/svg+xml",
        size: LOGO_MAX_SVG_BYTES + 1,
      }).ok
    ).toBe(false);
    expect(
      validateLogoFile({
        type: "image/png",
        size: LOGO_MAX_RASTER_BYTES + 1,
      }).ok
    ).toBe(false);
  });
});

describe("logoStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("salva, hidrata e remove logotipos", async () => {
    await jest.isolateModulesAsync(async () => {
      const storage = await import("@/lib/logoStorage");
      const sampleUrl = "data:image/png;base64,iVBORw0KGgo=";

      expect(storage.saveLogo("logo_1", sampleUrl)).toEqual({
        persisted: true,
      });
      expect(storage.getLogoSnapshot("logo_1")).toBe(sampleUrl);

      storage.removeLogo("logo_1");
      expect(storage.getLogoSnapshot("logo_1")).toBeNull();
    });
  });

  it("ignora envelope corrompido ou URL inválida no localStorage", async () => {
    window.localStorage.setItem(
      "a4-scopes:logos:v1",
      JSON.stringify({
        version: 1,
        data: {
          ok: "data:image/png;base64,AAA",
          bad: "https://example.com/logo.png",
        },
      })
    );

    await jest.isolateModulesAsync(async () => {
      const storage = await import("@/lib/logoStorage");
      storage.hydrateLogos();

      expect(storage.getLogoSnapshot("ok")).toBe("data:image/png;base64,AAA");
      expect(storage.getLogoSnapshot("bad")).toBeNull();
    });
  });

  it("mantém o logo em memória quando o localStorage falha por cota", async () => {
    const spy = jest
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("Quota exceeded", "QuotaExceededError");
      });

    try {
      await jest.isolateModulesAsync(async () => {
        const storage = await import("@/lib/logoStorage");
        const sampleUrl = "data:image/webp;base64,UklGR";

        expect(storage.saveLogo("logo_quota", sampleUrl)).toEqual({
          persisted: false,
        });
        expect(storage.getLogoSnapshot("logo_quota")).toBe(sampleUrl);
      });
    } finally {
      spy.mockRestore();
    }
  });
});