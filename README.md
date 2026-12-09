# ARA OS 12+ v3 // Transformers Neural Multi-Agent OS — 12.9.0

![versão](https://img.shields.io/badge/vers%C3%A3o-12.9.0-ff2a85)
![Next.js](https://img.shields.io/badge/Next.js-15.5-000000)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6)
![testes](https://img.shields.io/badge/testes-37_passando-00f59b)
![CI](https://img.shields.io/badge/CI-typecheck_%2B_lint_%2B_testes_%2B_build-00f0ff)

Sistema operacional de IA multi-agente (10 repositórios `allyxzs/*`) com **Chatbot Neural 100% movido por Hugging Face Transformers** (`@huggingface/transformers` v3 via **WebGPU / WebAssembly** em Web Worker dedicado + servidor opcional **PyTorch Transformers**), **ZERO respostas automáticas/hardcoded**, **Modo Claro/Escuro**, **Motor Global de Cores** e **Vórtice 3D WebGL opcional**.

![demo](assets/demo.gif)

## Novidades da 12.9.0

A v3 chegou com o app quebrado em produção e sem nenhuma rede de segurança. A 12.9.0 conserta a base e prova cada conserto com testes:

- **O build de produção voltou a funcionar.** O `npm run build` falhava na checagem de tipos por um `as const` inválido em `ChatConsole.tsx:280` (o comando `/imagine` do Vinta Studio). Em `npm run dev` o erro passava batido, então nenhum build de produção, Docker ou deploy na Vercel funcionava. Corrigido com o tipo `VintaStyle` de verdade — `tsc --noEmit` limpo e build verde.
- **Erro de hidratação React #418 eliminado.** A página carregava com erro no console: os logs iniciais do painel Kernel DMA nasciam com `new Date()` na criação da store, então o servidor pré-renderizava um horário e o cliente hidratava com outro (ex.: `10:44:42` vs `10:44:52`) e o React descartava a árvore hidratada. Agora o horário só é exibido depois do mount — 0 erros de console no teste headless.
- **`npm run lint` funcionava só no papel.** O `next lint` está depreciado no Next 15.5 e caía num assistente interativo de configuração do ESLint. Migrado para o ESLint CLI (flat config + `eslint-config-next` via `FlatCompat`): `npm run lint` agora roda de verdade — 0 erros.
- **37 testes (Vitest), antes 0.** Cobrem o motor matemático Veritas, o roteador multi-agente, o parser `<think>` do AraThink, a memória Mnemos e o traço de raciocínio — incluindo um teste que pegou um bug real (abaixo).
- **Veritas não "verifica" mais injeção.** O teste de segurança revelou que `solveMathPrompt("calcule process.exit(1)")` extraía o `(1)` da frase e devolvia o resultado `1` como cálculo verificado. Agora qualquer sobra com cara de código (`.`, aspas, chaves, `process`/`require`/`constructor`) é rejeitada — e pedidos naturais como `calcule 2+2 por favor` continuam funcionando.
- **CI no GitHub Actions.** Typecheck + lint + testes + build em Node 20 e 22 a cada push/PR.
- **Docker Compose usava o arquivo de exemplo como ambiente.** O `env_file` apontava para o `.env.example`; agora usa o `.env` de verdade e não quebra quando ele não existe.
- **Erros de provedor local agora falam português claro.** Sem Ollama ou sem o servidor PyTorch, a API devolvia o cru `fetch failed`; agora diz qual serviço está indisponível e como iniciar.
- **Dependências Python travadas por major.** `requirements.txt` sem teto podia instalar um `transformers` 5.x (que remove `torch_dtype`) e quebrar o `server.py`. Agora `torch<3`, `transformers<5`, `accelerate<2`, `fastapi<1`, `pydantic<3`.
- **Rótulo de versão alinhado.** A rota `/api/agents` dizia `AETHER v6.0` enquanto a interface diz `AETHER v6.5`.

## Como Executar

### 1. Projeto Full-Stack Next.js 15 + Transformers.js (Recomendado)
```bash
npm install
npm run dev
```
Acesse `http://localhost:3000`. Na primeira mensagem (ou clicando em **PRÉ-CARREGAR**), o modelo Transformer escolhido é baixado do Hugging Face Hub para o cache local do navegador e passa a responder localmente.

### 2. Servidor Opcional PyTorch Hugging Face Transformers (Python)
```bash
cd backend-python
pip install -r requirements.txt
python3 server.py
```
Depois, no Ara OS 12+, selecione **PyTorch Transformers (Local)** no seletor de motor do chat.

### 3. Preview Instantâneo 1-Arquivo
Sirva `standalone/ara-os-12-plus.html` com `python3 -m http.server 8080` e abra no navegador para rodar `@huggingface/transformers` v3 diretamente via CDN sem `npm install`.

### Docker
```bash
cp .env.example .env   # opcional — o compose funciona sem ele
docker compose up --build
```

## Verificação (12.9.0)

```bash
npm run typecheck   # limpo
npm run lint        # 0 erros (34 avisos intencionais: `any` nas fronteiras
                    # dinâmicas — SDK Transformers sem tipos, mensagens do
                    # Worker e JSONs — e <img> com data-URL do Vinta)
npm run test        # 37/37 passando
npm run build       # verde — 5 rotas (/, /api/agents, /api/chat, /api/image)
```

Smoke test headless no build de produção (`next start`): página 200, vórtice renderizando, comando `/imagine vórtice neon` gerando imagem procedural com seed, drawer de personalização abrindo, **0 erros de console, 0 requisições falhas**.

![dashboard](assets/print-dashboard.png)
![/imagine — Vinta Studio](assets/print-imagine.png)
![personalização](assets/print-customizar.png)

## Novidades da Atualização v3 (Transformers & Chatbot Máximo)

- **100% Livre de Respostas Automáticas:** removido completamente o antigo fallback estático. Toda resposta é inferida token por token por um modelo **Transformer** real.
- **Hugging Face Transformers.js v3 no Navegador (`WebGPU` + fallback automático `WASM`):** executa modelos reais de pesos abertos em um Web Worker sem travar a interface 3D, com barra de progresso em tempo real e cache persistente no navegador:
  - `onnx-community/Qwen2.5-0.5B-Instruct` (~380 MB — ultra-rápido, ótimo em Português)
  - `onnx-community/Qwen2.5-1.5B-Instruct` (~1.0 GB — equilibrado, alta inteligência geral)
  - `onnx-community/DeepSeek-R1-Distill-Qwen-1.5B-ONNX` (~1.1 GB — **AraThink nativo `<think>`**)
  - `onnx-community/Qwen2.5-Coder-1.5B-Instruct` (~1.0 GB — especialista em algoritmos, código e sites)
  - `HuggingFaceTB/SmolLM2-360M-Instruct` (~240 MB — ultra-leve para CPU/WASM)
  - `HuggingFaceTB/SmolLM2-1.7B-Instruct` (~1.1 GB — conversação e criatividade)
  - Suporte a **qualquer ID de repositório ONNX customizado** do Hugging Face Hub.
- **AraThink Real (`<think>...</think>`):** parseia ao vivo a cadeia de pensamento gerada pelo modelo Transformer enquanto os tokens chegam.
- **Embeddings Neurais no Mnemos:** busca vetorial por similaridade de cosseno usando `Xenova/all-MiniLM-L6-v2` (ativável em *Personalizar → IA / API*).
- **Recursos Avançados de Chat:**
  - Streaming real token-a-token com telemetria (**tokens**, **tok/s**, **TTFT**, **WebGPU/WASM**) e botão **PARAR** (`InterruptableStoppingCriteria`)
  - Renderizador Markdown completo com blocos de código, **Copiar**, **Baixar arquivo** e botão automático **PREVIEW AO VIVO** para sites HTML gerados pelo Transformer
  - **Regenerar**, **Editar & Reenviar**, **Excluir**, **Exportar `.md`**, **Entrada por Voz (PT-BR)**, **Leitura em Voz Alta (TTS)** e painel de hiperparâmetros (**Temperatura**, **Top-P**, **Max Tokens**, **Repetition Penalty**, **System Prompt**)
- **Servidor Opcional PyTorch Transformers (`backend-python/server.py`):** rode modelos PyTorch Hugging Face completos com CUDA/CPU via FastAPI SSE no Kali Linux.
- **Ponte Multi-Provedor:** também suporta **Ollama Local**, **OpenAI / OpenRouter / Groq**, **Google Gemini** e **Anthropic Claude** com streaming SSE real.

## Limites honestos

- **A inferência com modelo Transformer não foi testada de ponta a ponta aqui:** ela baixa de 240 MB a 1,1 GB do Hugging Face Hub e precisa de WebGPU/WASM — o ambiente de verificação não tem GPU nem acesso ao Hub. O que foi testado de verdade: build, hidratação, APIs, `/imagine` procedural e toda a lógica local (roteador, Veritas, Mnemos, AraThink) via testes.
- **O backend Python não foi executado:** `server.py` só foi verificado por compilação (`py_compile`). Rodar de verdade exige baixar `torch` + o modelo — fica para a máquina com GPU/CPU.
- **A telemetria de `/api/agents` é simulada:** confiança e latência são sorteadas em torno da confiança-base de cada agente; o status é sempre `ONLINE`. Os agentes de verdade são os repositórios `allyxzs/*` — o roteador local usa as palavras-chave deles.
- **O `/imagine` do Vinta Studio é procedural:** a imagem é desenhada por canvas a partir do seed do prompt, não gerada por um modelo de difusão (o provedor OpenAI/DALL-E 3 é opcional, com chave).
