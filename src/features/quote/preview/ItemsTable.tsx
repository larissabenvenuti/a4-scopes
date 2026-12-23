import { formatBRL } from "@/lib/format";

interface DisplayItem {
  itemId: string;
  description: string;
  details?: string;
  quantity: number;
  unitPriceCents: number;
}

interface ItemsTableProps {
  items: DisplayItem[];
  itemTotalsCents: number[];
}

const quantityFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});

function formatQuantity(value: number): string {
  return quantityFormatter.format(
    Number.isFinite(value) ? Math.max(0, value) : 0
  );
}

export function ItemsTable({ items, itemTotalsCents }: ItemsTableProps) {
  return (
    <div className="mt-8">
      <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        Escopo dos serviços
      </h2>
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-y border-zinc-200 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            <th className="py-2.5 pr-4 font-semibold">Descrição</th>
            <th className="w-14 whitespace-nowrap py-2.5 px-2 text-right font-semibold">
              Qtd.
            </th>
            <th className="w-28 whitespace-nowrap py-2.5 px-2 text-right font-semibold">
              Unitário
            </th>
            <th className="w-28 whitespace-nowrap py-2.5 pl-2 text-right font-semibold">
              Subtotal
            </th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className="border-b border-zinc-100 py-6 text-center text-xs text-zinc-400"
              >
                Nenhum serviço adicionado.
              </td>
            </tr>
          ) : (
            items.map((item, index) => (
              <tr
                key={item.itemId || index}
                className="keep-together border-b border-zinc-100 align-top"
              >
                <td className="py-3 pr-4 break-words">
                  <p className="text-zinc-800">
                    {item.description.trim() || "Serviço sem descrição"}
                  </p>
                  {item.details?.trim() ? (
                    <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                      {item.details.trim()}
                    </p>
                  ) : null}
                </td>
                <td className="whitespace-nowrap py-3 px-2 text-right tabular-nums text-zinc-700">
                  {formatQuantity(item.quantity)}
                </td>
                <td className="whitespace-nowrap py-3 px-2 text-right tabular-nums text-zinc-700">
                  {formatBRL(item.unitPriceCents)}
                </td>
                <td className="whitespace-nowrap py-3 pl-2 text-right font-medium tabular-nums text-zinc-900">
                  {formatBRL(itemTotalsCents[index] ?? 0)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}