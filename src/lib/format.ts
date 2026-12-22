const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatBRL(cents: number): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  return brlFormatter.format(safeCents / 100);
}

export function formatDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  return iso.split("-").reverse().join("/");
}