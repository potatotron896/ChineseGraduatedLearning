# Histórico de Versões — Skill `create-story`

Todas as versões da skill `.agents/skills/create-story` foram salvas nesta pasta (`evals/skill-versions/`), fora de `.agents/skills/` para não interferir na descoberta automática de skills da IDE.

## Mapa das versões

| Versão | Commit | Data | Arquivos | Principais mudanças |
|---|---|---|---|---|
| **v1** | `9881a58` | 2026-11-25 15:16 | [SKILL.md](v1-9881a58/SKILL.md) | Versão inicial: protocolo Two-Pass (5 regras sintáticas anti-*translationese*), distribuição HSK 1/2/3 básica, tokens/etimologia e `story:build`. |
| **v2** | `f663ca4` | 2026-11-25 15:58 | [SKILL.md](v2-f663ca4/SKILL.md) | Adiciona **Seção 5 (Briefing Narrativo)**: tabela de tamanho de capítulo, palavras-alvo (`≥5x`) e revisão (`≥2x`), padrão repetido, *"mostrar, não dizer"* e checklist de 8 itens. |
| **v3** | `434e1cc` | 2026-12-07 14:21 | [SKILL.md](v3-434e1cc/SKILL.md) | Adiciona **Seção 5.7**: `comprehensionQuiz` (recomendado, 3 perguntas autorais por capítulo). |
| **v4** | `8307d9f` | 2026-12-07 14:54 | [SKILL.md](v4-8307d9f/SKILL.md) | Introduz os **Degraus Pedagógicos (`1.0`, `1.5`, `2.0`, `2.5`, `3.0`)** sob o princípio *"uma variável por vez"* (separando subida de gramática e vocabulário). |
| **v5** | `44cd2ea` | 2026-12-07 21:31 | [SKILL.md](v5-44cd2ea/SKILL.md) | Torna o **quiz com áudio obrigatório** (`type: "listening"` + `audioStartMs`/`audioEndMs` sincronizados após `story:build`). |
| **v6** | `b9ff84a` | 2026-12-09 21:40 | [SKILL.md](v6-b9ff84a/SKILL.md) + `references/` (8 arquivos) | Refatoração modular: fluxo em 8 etapas, **bíblia do mundo (`bible.md`)**, rascunho em texto puro (`ch-<n>.draft.txt`), **subagentes revisores independentes** (coerência + gramática só com chinês), `audioSentenceId` automático e validação com `scripts/check-story.mjs`. |
| **v7** | `2f9cd90` | 2026-12-10 | [SKILL.md](v7-2f9cd90/SKILL.md) + `references/` (8 arquivos) | Introduz o **Eval Gate simultâneo (até 3 tentativas)** unindo `check-story --draft`, Juiz A (`coherence`) e Juiz B (`naturalness` + `rhythm`). |
| **v8** *(atual)* | *working tree* | 2026-12-10 | [SKILL.md](v8/SKILL.md) + `references/` (8 arquivos) | Remove `rhythm` da validação de rascunho e **separa as validações em fases sequenciais** (Etapa 3 Coerência → Etapa 4 Mandarim → Etapa 5 Determinístico + revalidação pós-HSK). |

## Como testar uma versão específica com o benchmark

1. Escolha um briefing fixo em `evals/datasets/skill-benchmark.md` (ex.: Caso 1, 2 ou 3).
2. Peça no chat da IDE para gerar o capítulo **seguindo estritamente** o arquivo da versão escolhida (ex.: `evals/skill-versions/v1-9881a58/SKILL.md` vs. `evals/skill-versions/v6-b9ff84a/SKILL.md`).
3. Avalie o resultado com:
   - **Etapa 1 (determinística):** `node evals/run.mjs --slug=<slug>` (ou `node scripts/check-story.mjs --draft=...` para medir o *first-pass*);
   - **Etapa 2 (qualitativa):** rubrica `evals/rubrics/story-rubric.md` + `node evals/record-judge.mjs`.
4. Compare os resultados entre versões em `evals/results/latest-report.md`.

