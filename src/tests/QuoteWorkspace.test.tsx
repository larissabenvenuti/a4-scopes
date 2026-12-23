import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QuoteWorkspace } from "@/features/quote/QuoteWorkspace";

const mockPrint = jest.fn();
let lastPrintOptions: { documentTitle?: string } | undefined;

jest.mock("react-to-print", () => ({
  useReactToPrint: (options: { documentTitle?: string }) => {
    lastPrintOptions = options;
    return mockPrint;
  },
}));

function getSummaryRow(preview: HTMLElement, label: string): HTMLElement {
  const term = within(preview).getByText(label, { selector: "dt" });
  if (!term.parentElement) {
    throw new Error(`Linha "${label}" não encontrada no preview.`);
  }
  return term.parentElement;
}

describe("QuoteWorkspace", () => {
  beforeEach(() => {
    mockPrint.mockClear();
    lastPrintOptions = undefined;
  });

  it("renderiza o exemplo inicial sem desconto nem impostos", () => {
    render(<QuoteWorkspace />);

    const preview = screen.getByRole("article");
    expect(within(preview).getByText("PROP-0001")).toBeInTheDocument();
    expect(getSummaryRow(preview, "Subtotal")).toHaveTextContent(
      /R\$\s*3\.800,00$/,
    );
    expect(getSummaryRow(preview, "Total")).toHaveTextContent(
      /R\$\s*3\.800,00$/,
    );
    expect(screen.getByText("Nenhum desconto aplicado.")).toBeInTheDocument();
    expect(screen.getByText("Nenhum imposto adicionado.")).toBeInTheDocument();
  });

  it("adiciona e remove serviços e impede remover o último item", () => {
    render(<QuoteWorkspace />);

    expect(screen.getAllByLabelText("Descrição")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Adicionar serviço" }));
    expect(screen.getAllByLabelText("Descrição")).toHaveLength(3);

    fireEvent.click(screen.getByRole("button", { name: "Remover serviço 1" }));
    expect(screen.getAllByLabelText("Descrição")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Remover serviço 1" }));
    expect(screen.getAllByLabelText("Descrição")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Remover serviço 1" }),
    ).toBeDisabled();
  });

  it("adiciona e remove subdescrição opcional refletindo no preview", () => {
    render(<QuoteWorkspace />);

    const preview = screen.getByRole("article");
    const addButtons = screen.getAllByRole("button", {
      name: "Adicionar subdescrição",
    });

    fireEvent.click(addButtons[0]);
    const detailsInputs = screen.getAllByLabelText("Subdescrição (opcional)");
    fireEvent.change(detailsInputs[0], {
      target: { value: "Detalhe de exemplo no escopo" },
    });

    expect(
      within(preview).getByText("Detalhe de exemplo no escopo"),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remover subdescrição do serviço 1",
      }),
    );

    expect(
      within(preview).queryByText("Detalhe de exemplo no escopo"),
    ).not.toBeInTheDocument();
  });

  it("atualiza o total ao editar valor, aplicar desconto e adicionar imposto", async () => {
    render(<QuoteWorkspace />);

    const preview = screen.getByRole("article");
    const priceInputs = screen.getAllByLabelText("Valor unitário");

    fireEvent.change(priceInputs[0], { target: { value: "200000" } });
    expect(getSummaryRow(preview, "Total")).toHaveTextContent(
      /R\$\s*4\.800,00$/,
    );

    fireEvent.change(priceInputs[0], { target: { value: "150000" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar desconto" }));
    fireEvent.click(screen.getByRole("tab", { name: "Valor fixo (R$)" }));
    fireEvent.change(screen.getByLabelText("Valor do desconto"), {
      target: { value: "80000" },
    });
    expect(getSummaryRow(preview, "Total")).toHaveTextContent(
      /R\$\s*3\.000,00$/,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Remover desconto" }));
    });
    expect(getSummaryRow(preview, "Total")).toHaveTextContent(
      /R\$\s*3\.800,00$/,
    );

    fireEvent.click(screen.getByRole("button", { name: "Adicionar desconto" }));
    fireEvent.change(screen.getByLabelText("Percentual de desconto (%)"), {
      target: { value: "10" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar imposto" }));
    fireEvent.change(screen.getByLabelText("Imposto 1"), {
      target: { value: "ISS" },
    });
    fireEvent.change(screen.getByLabelText("Alíquota (%)"), {
      target: { value: "5" },
    });

    expect(getSummaryRow(preview, "Total")).toHaveTextContent(
      /R\$\s*3\.591,00$/,
    );
  });

  it("aciona a impressão com nome de arquivo sanitizado quando a proposta é válida", async () => {
    render(<QuoteWorkspace />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));
    });

    await waitFor(() => {
      expect(mockPrint).toHaveBeenCalledTimes(1);
    });
    expect(lastPrintOptions?.documentTitle).toBe(
      "proposta-PROP-0001-Cliente-Exemplo",
    );
  });

  it("mantém o preview com rascunho incompleto e bloqueia apenas a exportação", async () => {
    render(<QuoteWorkspace />);

    const preview = screen.getByRole("article");
    const numberInput = screen.getByLabelText("Número");

    fireEvent.change(numberInput, { target: { value: "" } });
    expect(within(preview).getByText("—")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));

    expect(
      await screen.findByText("Informe o número da proposta"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Revise os campos destacados antes de exportar."),
    ).toBeInTheDocument();
    expect(mockPrint).not.toHaveBeenCalled();
  });

  it("inicia a calculadora zerada e insere o serviço calculado na proposta", () => {
    render(<QuoteWorkspace />);

    const desktopTabs = screen.getByRole("tablist", {
      name: "Alternar entre documento e calculadora",
    });
    fireEvent.click(
      within(desktopTabs).getByRole("tab", { name: "Calculadora" }),
    );

    expect(screen.getByTestId("hourly-rate-value")).toHaveTextContent(
      /R\$\s*0,00/,
    );

    fireEvent.change(screen.getByLabelText("Valor líquido desejado"), {
      target: { value: "500000" },
    });
    fireEvent.change(screen.getByLabelText("Horas faturáveis por semana"), {
      target: { value: "25" },
    });

    expect(screen.getByTestId("hourly-rate-value")).toHaveTextContent(
      /R\$\s*46,15/,
    );

    fireEvent.change(screen.getByLabelText("Descrição do serviço"), {
      target: { value: "Consultoria de arquitetura" },
    });
    fireEvent.change(screen.getByLabelText("Horas estimadas"), {
      target: { value: "10" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Inserir no orçamento" }),
    );

    const preview = screen.getByRole("article");
    expect(
      within(preview).getByText("Consultoria de arquitetura"),
    ).toBeInTheDocument();
    expect(within(preview).getByText(/R\$\s*461,50/)).toBeInTheDocument();
  });
});
