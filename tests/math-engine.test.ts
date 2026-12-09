import { describe, expect, it } from "vitest";
import { solveMathPrompt } from "@/lib/agents/math-engine";

describe("solveMathPrompt (Veritas)", () => {
  it("resolve expressão aritmética com precedência", () => {
    const s = solveMathPrompt("quanto é 2 + 3 * 4?");
    expect(s.detected).toBe(true);
    expect(s.type).toBe("expression");
    expect(s.result).toBe("14");
  });

  it("resolve potência e raiz", () => {
    const s = solveMathPrompt("calcule 2^10 + sqrt(81)");
    expect(s.detected).toBe(true);
    expect(s.result).toBe("1033");
  });

  it("resolve integral definida de x^2 de 0 a 3 (≈ 9)", () => {
    const s = solveMathPrompt("integral de x^2 de 0 ate 3");
    expect(s.detected).toBe(true);
    expect(s.type).toBe("integral");
    expect(Number(s.result)).toBeCloseTo(9, 3);
  });

  it("resolve derivada de x^3 em x = 2 (≈ 12)", () => {
    const s = solveMathPrompt("derivada de x^3 em x = 2");
    expect(s.detected).toBe(true);
    expect(s.type).toBe("derivative");
    expect(Number(s.result)).toBeCloseTo(12, 3);
  });

  it("resolve equação quadrática x^2 - 5x + 6 = 0", () => {
    const s = solveMathPrompt("resolva x^2 -5x +6 = 0");
    expect(s.detected).toBe(true);
    expect(s.type).toBe("quadratic");
    expect(s.result).toContain("3");
    expect(s.result).toContain("2");
  });

  it("não detecta matemática em texto comum", () => {
    const s = solveMathPrompt("oi, tudo bem? me conta uma história");
    expect(s.detected).toBe(false);
    expect(s.type).toBe("none");
  });

  it("rejeita injeção de código via Function", () => {
    // safeEvalMath usa whitelist de caracteres: nada além de
    // dígitos, operadores e Math.* permitidos pode ser avaliado.
    for (const evil of [
      "calcule process.exit(1)",
      "calcule ({}).constructor.constructor('return 1')()",
      "calcule require('fs')",
      "calcule globalThis.process",
    ]) {
      const s = solveMathPrompt(evil);
      expect(s.detected, evil).toBe(false);
    }
  });

  it("não quebra com expressão inválida", () => {
    const s = solveMathPrompt("calcule 2 + ");
    expect(s.detected).toBe(false);
  });

  it("ainda resolve pedido natural com palavras sobrando", () => {
    const s = solveMathPrompt("calcule 2+2 por favor");
    expect(s.detected).toBe(true);
    expect(s.result).toBe("4");
  });
});
