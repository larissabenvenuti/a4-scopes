import type { QuoteInput } from "./quote.schema";

export type QuoteStatus = "rascunho" | "enviado" | "aprovado" | "recusado";

export interface SavedQuote {
  id: string;
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
  data: QuoteInput;
}

export interface StorageEnvelope<T> {
  version: 1;
  data: T;
}