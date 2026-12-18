import { beforeEach, describe, expect, it, vi } from "vitest";
import { alvoDoLink, aoClicar, registrarClique } from "./visitas";

describe("alvoDoLink", () => {
  it.each([
    ["/curriculo/Andre-Ruperto-Full-Stack.pdf", "curriculo-full-stack"],
    ["/curriculo/Andre-Ruperto-Engenharia-de-Dados.pdf", "curriculo-dados"],
    ["https://github.com/AndreRuperto", "github"],
    ["https://www.linkedin.com/in/andrerup", "linkedin"],
    ["mailto:contato@andreruperto.dev", "email"],
    ["https://wa.me/5561", "whatsapp"],
    ["https://www.exemplo.com/a?b=1", "site:exemplo.com"],
    ["#projects", null],
    ["/estudo-de-caso/sistema-interno", null],
  ])("%s → %s", (href, alvo) => expect(alvoDoLink(href)).toBe(alvo));
});

describe("envio", () => {
  const beacon = vi.fn();
  beforeEach(() => {
    beacon.mockClear();
    vi.stubGlobal("localStorage", { getItem: () => null });
    Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
  });

  it("clique num ícone dentro do link conta", () => {
    document.body.innerHTML = '<a href="https://github.com/x"><span id="i"></span></a>';
    aoClicar({ target: document.getElementById("i") } as unknown as MouseEvent);
    expect(beacon).toHaveBeenCalledOnce();
  });

  it("navegador com login do admin não conta", () => {
    vi.stubGlobal("localStorage", { getItem: () => "x" });
    registrarClique("github");
    expect(beacon).not.toHaveBeenCalled();
  });

  it("armazenamento bloqueado não derruba quem chamou", () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("bloqueado"); } });
    expect(() => registrarClique("contato-enviado")).not.toThrow();
  });
});
