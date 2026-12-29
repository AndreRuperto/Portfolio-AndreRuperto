import { afterEach, describe, expect, it, vi } from "vitest";
import { calculateDuration } from "./duracao";

const FUSO_ORIGINAL = process.env.TZ;

afterEach(() => {
  vi.useRealTimers();
  if (FUSO_ORIGINAL === undefined) delete process.env.TZ;
  else process.env.TZ = FUSO_ORIGINAL;
});

describe.each([
  { fuso: "UTC", mesDaMeiaNoiteUtc: 0 },
  { fuso: "America/Sao_Paulo", mesDaMeiaNoiteUtc: 11 },
])("calculateDuration em $fuso", ({ fuso, mesDaMeiaNoiteUtc }) => {
  it("dá a mesma duração para datas no primeiro dia do mês", () => {
    process.env.TZ = fuso;
    // Prova que o fuso trocou de verdade: em São Paulo, a meia-noite UTC de 1º de janeiro ainda é dezembro.
    expect(new Date("2024-01-01").getMonth()).toBe(mesDaMeiaNoiteUtc);

    expect(calculateDuration("2024-01-01", "2025-05-09")).toBe("(1 ano e 4 meses)");
    expect(calculateDuration("2026-02-01", "2026-05-31")).toBe("(3 meses)");
    expect(calculateDuration("2025-05-12", "2025-06-05")).toBe("(1 mês)");
    expect(calculateDuration("2024-03-01", "2026-03-01")).toBe("(2 anos)");
  });

  it("sem data de fim, conta até hoje", () => {
    process.env.TZ = fuso;
    vi.useFakeTimers({ now: new Date("2026-12-15T12:00:00Z") });
    expect(calculateDuration("2025-11-01", null)).toBe("(1 ano e 1 mês)");
  });
});
