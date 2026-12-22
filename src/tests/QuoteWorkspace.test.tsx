import { fireEvent, render, screen, within } from "@testing-library/react";
import { QuoteWorkspace } from "@/features/quote/QuoteWorkspace";

describe("QuoteWorkspace", () => {
  it("renderiza o exemplo inicial com o total calculado no preview", () => {
    render(<QuoteWorkspace />);

    const preview = screen.getByRole("article");
    expect(within(preview).getByText("PROP-0001")).toBeInTheDocument();
    expect(within(preview).getByText(/R\$\s*3\.591,00/)).toBeInTheDocument();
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
      screen.getByRole("button", { name: "Remover serviço 1" })
    ).toBeDisabled();
  });

  it("atualiza o total do preview em tempo real ao editar valor e desconto", () => {
    render(<QuoteWorkspace />);

    const preview = screen.getByRole("article");
    const priceInputs = screen.getAllByLabelText("Valor unitário");

    fireEvent.change(priceInputs[0], { target: { value: "200000" } });
    expect(within(preview).getByText(/R\$\s*4\.536,00/)).toBeInTheDocument();

    fireEvent.change(priceInputs[0], { target: { value: "150000" } });
    fireEvent.click(screen.getByRole("tab", { name: "Valor fixo (R$)" }));
    fireEvent.change(screen.getByLabelText("Valor do desconto"), {
      target: { value: "80000" },
    });
    expect(within(preview).getByText(/R\$\s*3\.150,00/)).toBeInTheDocument();
  });

  it("mantém o preview com rascunho incompleto e bloqueia apenas a exportação", async () => {
    render(<QuoteWorkspace />);

    const preview = screen.getByRole("article");
    const numberInput = screen.getByLabelText("Número");

    fireEvent.change(numberInput, { target: { value: "" } });
    expect(within(preview).getByText("—")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));

    expect(
      await screen.findByText("Informe o número da proposta")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Revise os campos destacados antes de exportar.")
    ).toBeInTheDocument();
  });
});