import { z } from "zod";

const cents = z.number().int().nonnegative();
const percent = z.number().min(0).max(100);

export const partySchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  document: z.string().trim(),
  email: z.union([z.literal(""), z.email("E-mail inválido")]),
  phone: z.string(),
  address: z.string(),
});

export const itemSchema = z.object({
  itemId: z.string(),
  description: z.string().trim().min(1, "Descreva o serviço"),
  details: z.string().optional(),
  quantity: z.number().positive("Quantidade maior que zero"),
  unitPriceCents: cents,
});

export const taxSchema = z.object({
  taxId: z.string(),
  label: z.string(),
  percent,
});

export const quoteSchema = z
  .object({
    number: z.string().trim().min(1, "Informe o número da proposta"),
    issueDate: z.iso.date(),
    validUntil: z.iso.date(),
    emitter: partySchema.extend({
      logoId: z.string().nullable(),
    }),
    client: partySchema,
    items: z.array(itemSchema).min(1, "Adicione ao menos um serviço"),
    discount: z.object({
      mode: z.enum(["percent", "fixed"]),
      percent,
      amountCents: cents,
    }),
    taxes: z.array(taxSchema),
    paymentTerms: z.string(),
    notes: z.string(),
  })
  .refine((q) => q.validUntil >= q.issueDate, {
    path: ["validUntil"],
    message: "A validade deve ser posterior à emissão",
  });

export type QuoteInput = z.input<typeof quoteSchema>;
export type Quote = z.output<typeof quoteSchema>;
export type QuoteItem = z.output<typeof itemSchema>;
export type QuoteTax = z.output<typeof taxSchema>;