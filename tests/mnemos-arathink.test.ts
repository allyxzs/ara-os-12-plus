import { describe, expect, it } from "vitest";
import {
  chunkDocument,
  cosineSimilarity,
  extractAutoMemory,
  retrieveRelevantMemories,
  tokenize,
  type MemoryEntry,
} from "@/lib/agents/mnemos";
import { buildAraThinkTrace } from "@/lib/agents/arathink";

function mem(title: string, content: string): MemoryEntry {
  return {
    id: `mem-${title}`,
    title,
    content,
    source: "manual",
    tags: [],
    pinned: false,
    createdAt: new Date().toISOString(),
    tokens: 10,
  };
}

describe("mnemos", () => {
  it("tokenize remove stopwords e acentos", () => {
    const tokens = tokenize("O gatinho da casa é muito fofo");
    expect(tokens).toContain("gatinho");
    expect(tokens).toContain("casa");
    expect(tokens).toContain("fofo");
    expect(tokens).not.toContain("o");
    expect(tokens).not.toContain("da");
  });

  it("cosineSimilarity: vetores iguais = 1, ortogonais = 0", () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1, 6);
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 6);
    expect(cosineSimilarity([1, 2], [1, 2])).toBeCloseTo(1, 6);
  });

  it("cosineSimilarity: tamanhos diferentes = 0", () => {
    expect(cosineSimilarity([1, 2], [1])).toBe(0);
  });

  it("retrieveRelevantMemories ranqueia pelo conteúdo e descarta sem aderência", () => {
    const memories = [
      mem("Receita de bolo", "farinha, ovos, chocolate e fermento"),
      mem("Treino de perna", "agachamento, leg press e cadeira extensora"),
    ];
    const out = retrieveRelevantMemories("como fazer bolo de chocolate?", memories, 2);
    expect(out.length).toBe(1);
    expect(out[0].entry.title).toBe("Receita de bolo");
  });

  it("retrieveRelevantMemories retorna até topK quando há aderência", () => {
    const memories = [
      mem("Receita de bolo", "farinha, ovos, chocolate e fermento"),
      mem("Bolo de cenoura", "cenoura, chocolate e cobertura"),
    ];
    const out = retrieveRelevantMemories("bolo de chocolate", memories, 2);
    expect(out.length).toBe(2);
    expect(out.map((r) => r.entry.title).sort()).toEqual([
      "Bolo de cenoura",
      "Receita de bolo",
    ]);
  });

  it("retrieveRelevantMemories vazio retorna vazio", () => {
    expect(retrieveRelevantMemories("qualquer coisa", [], 4)).toEqual([]);
  });

  it("chunkDocument divide texto longo em blocos", () => {
    const chunks = chunkDocument("notas.txt", "x".repeat(2000), 900);
    expect(chunks.length).toBe(3);
    expect(chunks[0].title).toContain("Bloco 1/3");
    expect(chunks[0].pinned).toBe(true);
    expect(chunks[1].pinned).toBe(false);
  });

  it("extractAutoMemory captura nome do usuário", () => {
    const entry = extractAutoMemory("meu nome é Allyson");
    expect(entry).not.toBeNull();
    expect(entry!.title).toContain("Allyson");
  });

  it("extractAutoMemory captura preferência", () => {
    const entry = extractAutoMemory("prefiro tema escuro");
    expect(entry).not.toBeNull();
    expect(entry!.content).toContain("prefiro tema escuro");
  });

  it("extractAutoMemory ignora frase comum", () => {
    expect(extractAutoMemory("oi, tudo bem?")).toBeNull();
  });
});

describe("buildAraThinkTrace", () => {
  it("modo standard tem só a decomposição quando não há memória", () => {
    const trace = buildAraThinkTrace("oi", ["archon"], [], "standard");
    expect(trace.steps.length).toBe(1);
    expect(trace.reasoningDepthScore).toBe(78);
  });

  it("modo arathink tem 5 fases", () => {
    const trace = buildAraThinkTrace("pense nisso", ["archon", "noetra"], [], "arathink");
    expect(trace.steps.length).toBe(5);
    expect(trace.reasoningDepthScore).toBe(94);
    expect(trace.steps.map((s) => s.agent)).toContain("janus");
  });

  it("modo ultra tem 5 fases e score 99", () => {
    const trace = buildAraThinkTrace("pense nisso", ["archon"], [], "arathink-ultra");
    expect(trace.steps.length).toBe(5);
    expect(trace.reasoningDepthScore).toBe(99);
    expect(trace.totalDurationMs).toBeGreaterThan(0);
  });

  it("memória recuperada aparece no passo 02", () => {
    const trace = buildAraThinkTrace(
      "lembra do bolo?",
      ["archon"],
      [{ entry: mem("Receita de bolo", "chocolate"), score: 0.87 }],
      "standard"
    );
    expect(trace.steps.length).toBe(2);
    expect(trace.steps[1].thought).toContain("Receita de bolo");
  });
});
