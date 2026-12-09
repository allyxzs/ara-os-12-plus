import { describe, expect, it } from "vitest";
import {
  buildMultiAgentSystemPrompt,
  parseThinkStream,
  routeAgents,
} from "@/lib/agents/prompt-builder";

describe("routeAgents", () => {
  it("sempre inclui archon, cortex e mnemos", () => {
    const agents = routeAgents("olá", "standard");
    expect(agents).toContain("archon");
    expect(agents).toContain("cortex");
    expect(agents).toContain("mnemos");
  });

  it("roteia pedido de matemática para veritas", () => {
    const agents = routeAgents("calcule a integral de x^2", "standard");
    expect(agents).toContain("veritas");
  });

  it("roteia pedido de código para kernelis", () => {
    const agents = routeAgents("escreva uma função python para ordenar lista", "standard");
    expect(agents).toContain("kernelis");
  });

  it("roteia pedido de imagem para vinta", () => {
    const agents = routeAgents("gere uma imagem de um pôr do sol cyberpunk", "standard");
    expect(agents).toContain("vinta");
  });

  it("modo arathink adiciona noetra, janus e veritas", () => {
    const agents = routeAgents("olá", "arathink");
    expect(agents).toContain("noetra");
    expect(agents).toContain("janus");
    expect(agents).toContain("veritas");
  });

  it("agentes forçados entram com archon e cortex", () => {
    const agents = routeAgents("qualquer coisa", "standard", ["lumeta"]);
    expect(agents).toContain("lumeta");
    expect(agents).toContain("archon");
    expect(agents).toContain("cortex");
  });
});

describe("parseThinkStream", () => {
  it("texto sem think volta como resposta", () => {
    const out = parseThinkStream("Olá, tudo bem?");
    expect(out).toEqual({ thinking: "", answer: "Olá, tudo bem?", isCurrentlyThinking: false });
  });

  it("separa pensamento fechado da resposta", () => {
    const out = parseThinkStream("<think>raciocínio aqui</think>Resposta final");
    expect(out.thinking).toBe("raciocínio aqui");
    expect(out.answer).toBe("Resposta final");
    expect(out.isCurrentlyThinking).toBe(false);
  });

  it("think aberto indica que ainda está pensando", () => {
    const out = parseThinkStream("<think>estou pensando...");
    expect(out.thinking).toBe("estou pensando...");
    expect(out.answer).toBe("");
    expect(out.isCurrentlyThinking).toBe(true);
  });

  it("texto vazio não quebra", () => {
    expect(parseThinkStream("")).toEqual({
      thinking: "",
      answer: "",
      isCurrentlyThinking: false,
    });
  });
});

describe("buildMultiAgentSystemPrompt", () => {
  it("inclui papéis dos agentes ativos", () => {
    const prompt = buildMultiAgentSystemPrompt({
      activeAgents: ["cortex", "veritas"],
      araThinkMode: "standard",
      recalledMemories: [],
    });
    expect(prompt).toContain("Cortex");
    expect(prompt).toContain("Veritas");
    expect(prompt).toContain("ALLYXZS/CORTEX");
  });

  it("modo ultra pede raciocínio em <think>", () => {
    const prompt = buildMultiAgentSystemPrompt({
      activeAgents: ["archon"],
      araThinkMode: "arathink-ultra",
      recalledMemories: [],
    });
    expect(prompt).toContain("ARATHINK ULTRA");
    expect(prompt).toContain("<think>");
  });

  it("injeta resultado matemático verificado quando há", () => {
    const prompt = buildMultiAgentSystemPrompt({
      activeAgents: ["veritas"],
      araThinkMode: "standard",
      recalledMemories: [],
      mathVerification: {
        detected: true,
        type: "expression",
        input: "2+2",
        steps: [],
        result: "4",
      },
    });
    expect(prompt).toContain("VERITAS");
    expect(prompt).toContain("4");
  });

  it("injeta instruções personalizadas do usuário", () => {
    const prompt = buildMultiAgentSystemPrompt({
      activeAgents: ["archon"],
      araThinkMode: "standard",
      recalledMemories: [],
      customSystemPrompt: "Responda sempre em português.",
    });
    expect(prompt).toContain("Responda sempre em português.");
  });
});
