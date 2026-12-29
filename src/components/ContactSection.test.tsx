import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ContactSection from "./ContactSection";
import Servicos from "@/pages/Servicos";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const preencherEEnviar = () => {
  fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Ana" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@exemplo.com" } });
  fireEvent.change(screen.getByLabelText("Assunto"), { target: { value: "Vaga" } });
  fireEvent.change(screen.getByLabelText("Mensagem"), { target: { value: "Olá" } });
  fireEvent.click(screen.getByRole("button", { name: /Enviar mensagem/ }));
};

describe("ContactSection", () => {
  it("anuncia o erro e o mantém até a próxima tentativa", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<ContactSection />);
    preencherEEnviar();

    expect(await screen.findByText(/A mensagem não foi enviada/)).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toMatch(/não foi enviada/);

    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.getByRole("alert").textContent).toMatch(/não foi enviada/);
  });

  it("anuncia o sucesso numa região de status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));

    render(<ContactSection />);
    preencherEEnviar();

    expect(await screen.findByText(/Mensagem enviada/)).toBeTruthy();
    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toMatch(/Mensagem enviada/);
    expect((screen.getByLabelText("Nome") as HTMLInputElement).value).toBe("");
  });

  it("por padrão fala de vaga, com exemplos de campo neutros", () => {
    const { container } = render(<ContactSection />);
    expect(container).toHaveTextContent(/Procuro vaga de desenvolvedor Full Stack júnior/);
    expect(container).toHaveTextContent(/Inglês: leitura técnica avançada/);
    expect(screen.getByLabelText("Assunto").getAttribute("placeholder")).not.toMatch(/projeto|site/i);
    expect(screen.getByLabelText("Mensagem").getAttribute("placeholder")).not.toMatch(/projeto|site/i);
  });

  it("em /servicos fala com cliente, sem citar vaga nem inglês", () => {
    render(<MemoryRouter initialEntries={["/servicos"]}><Servicos /></MemoryRouter>);
    const secao = document.getElementById("contact")!;
    expect(secao).toHaveTextContent(/o que o site precisa fazer/);
    expect(secao).toHaveTextContent(/para quando/);
    expect(secao).toHaveTextContent(/referência/);
    expect(secao).not.toHaveTextContent(/vaga|inglês|júnior/i);
    expect(screen.getByLabelText("Mensagem").getAttribute("placeholder")).toMatch(/prazo/);
  });

  it("o campo isca fica fora do Tab e do leitor de tela e vai vazio no envio", async () => {
    const fetchFalso = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchFalso);
    const { container } = render(<ContactSection />);
    const isca = container.querySelector<HTMLInputElement>('[name="confirmar_site"]')!;
    expect(isca.tabIndex).toBe(-1);
    expect(isca.closest("[aria-hidden='true']")).not.toBeNull();

    preencherEEnviar();
    await screen.findByText(/Mensagem enviada/);
    expect(JSON.parse(fetchFalso.mock.calls[0][1].body)).toEqual({
      name: "Ana", email: "ana@exemplo.com", subject: "Vaga", message: "Olá", confirmar_site: "",
    });
  });
});
