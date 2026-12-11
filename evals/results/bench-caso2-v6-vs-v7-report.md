# Benchmark Comparativo — `create-story` v6 vs v7 (Caso 2, Degrau 1.5)

> **Data:** 2026-12-11  
> **Dataset:** `evals/datasets/skill-benchmark.md` — **Caso 2 (Continuação com Bíblia, Degrau 1.5)**  
> **Amostra:** 5 rodadas independentes com **v6** (`evals/skill-versions/v6-b9ff84a/SKILL.md`) e 5 rodadas independentes com **v7** (`.agents/skills/create-story/SKILL.md`), sem gerar áudio MP3 e sem alterar `content/stories/`, `src/data/` ou `history.jsonl`.  
> **Avaliação:** Grader determinístico (`evals/graders/deterministic.mjs`) + juízes qualitativos **cegos** (`sample-01` a `sample-10`) usando `evals/rubrics/story-rubric.md`.

---

## 1. Resumo Comparativo (Médias de 5 Rodadas)

| Métrica | v6 (`b9ff84a`) | v7 (`2f9cd90`) | Delta (v7 vs v6) |
|---|---:|---:|---:|
| **First-pass warnings** (`check-story --draft`) | 5.6 | **5.2** | -0.4 avisos |
| **Eval Gate `pass` em ≤ 3 tentativas** | N/A | **0 / 5** (0%) | — |
| **Geral Determinístico (0–100)** | **100.0** | 83.2 | -16.8 |
| **Pedagógico (0–100)** | **100.0** (5/5 com 0 avisos) | 73.0 (0/5 com 0 avisos) | -27.0 |
| **Léxico & Etimologia (0–100)** | 99.6 | 99.6 | 0.0 |
| **Integridade de Frases (0–100)** | **100.0** | 60.0 | -40.0 |
| **Quiz (0–100)** | **100.0** | **100.0** | 0.0 |
| **Aprovação Determinística (`pass`)** | **3 / 5** *(2 só por chars fora de `CHARACTER_DICTIONARY`)* | **0 / 5** | -3 |
| **Qualitativo: `naturalness` (1–5)** | **4.44** | 4.30 | -0.14 |
| **Qualitativo: `coherence` (1–5)** | **4.50** | 4.40 | -0.10 |
| **Qualitativo: `quizQuality` (1–5)** | 4.40 | 4.40 | 0.00 |
| **Qualitativo: `ptAndEtymology` (1–5)** | **4.60** | 4.40 | -0.20 |
| **Média Qualitativa Cega (1–5)** | **4.49** (5/5 `pass`) | 4.38 (5/5 `pass`) | -0.11 |

---

## 2. Resultados por Rodada

| Versão | Run | Amostra Cega | 1st-Pass Warns | Eval Gate | Geral Det. | Pedag. | Léxico | Frases | Quiz | Nat. | Coer. | Quiz Q. | PT/Etim. | Média Qual. |
|---|---:|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `v6` | 1 | `sample-03` | 7 | — | **100** | 100 | 100 | 100 | 100 | 4.5 | 4.5 | 4.0 | 4.5 | **4.38** |
| `v6` | 2 | `sample-07` | 6 | — | **100** | 100 | 99 | 100 | 100 | 4.5 | 4.5 | 4.5 | 4.5 | **4.50** |
| `v6` | 3 | `sample-09` | 4 | — | **100** | 100 | 100 | 100 | 100 | 4.5 | 4.5 | 4.5 | 5.0 | **4.63** |
| `v6` | 4 | `sample-01` | 5 | — | **100** | 100 | 99 | 100 | 100 | 4.2 | 4.5 | 4.5 | 4.5 | **4.42** |
| `v6` | 5 | `sample-05` | 6 | — | **100** | 100 | 100 | 100 | 100 | 4.5 | 4.5 | 4.5 | 4.5 | **4.50** |
| `v7` | 1 | `sample-06` | 7 | `false` (3/3) | **79** | 85 | 100 | 0 | 100 | 4.5 | 4.0 | 4.5 | 4.5 | **4.38** |
| `v7` | 2 | `sample-10` | 5 | `false` (3/3) | **82** | 55 | 99 | 100 | 100 | 4.5 | 4.5 | 4.5 | 4.5 | **4.50** |
| `v7` | 3 | `sample-02` | 6 | `false` (3/3) | **94** | 85 | 100 | 100 | 100 | 4.0 | 4.5 | 4.5 | 4.5 | **4.38** |
| `v7` | 4 | `sample-08` | 5 | `false` (3/3) | **79** | 85 | 100 | 0 | 100 | 4.0 | 4.5 | 4.0 | 4.5 | **4.25** |
| `v7` | 5 | `sample-04` | 3 | `false` (3/3) | **82** | 55 | 99 | 100 | 100 | 4.5 | 4.5 | 4.5 | 4.0 | **4.38** |

---

## 3. Diagnóstico: Por que `v6` superou `v7` neste benchmark?

1. **Política de escape em 3 tentativas da `v7` vs. loop até zerar avisos da `v6`:**
   - Na **v6**, a Etapa 5 exige ajustar o `.draft.txt` até obter `✅ Dentro das metas do degrau` antes de seguir. Todas as 5 rodadas da `v6` atingiram **100/100** no critério pedagógico.
   - Na **v7**, o **Eval Gate (Etapa 3)** tenta satisfazer ao mesmo tempo metas determinísticas + 3 notas qualitativas `≥ 4.0` em no máximo 3 tentativas. Em **5/5 rodadas**, o gate estourou o limite de 3 tentativas (política de escape) e o rascunho seguiu com pendências determinísticas:
     - `v7 run1`: `ch2-s36` com 21 hanzi (limite 18).
     - `v7 run2`: `听见` 4x (mín. 5), HSK1 86.1% / HSK2 13.9%.
     - `v7 run3`: `听见` 3x (mín. 5).
     - `v7 run4`: `听见` 4x (mín. 5).
     - `v7 run5`: `上去` 4x (mín. 5), HSK1 83.6% / HSK2 16.4%.
2. **Qualidade qualitativa equivalente (e ligeiramente superior na `v6`):**
   - Mesmo passando pelo Eval Gate com juízes de rascunho, a `v7` não superou a `v6` na avaliação cega final (`4.38` vs `4.49`), mostrando que as revisões sequenciais da `v6` (coerência + revisor nativo só em chinês) já entregavam naturalidade e coerência muito altas sem sacrificar o determinístico.
3. **Falha de schema em 2 rodadas da `v7` (`run1` e `run4`):**
   - `v7 run1` e `v7 run4` geraram `chapter.json` sem o array `tokens` nas frases, derrubando `Integridade de Frases` para `0`.
4. **Oportunidade clara para uma `v8`:**
   - Manter o Eval Gate da `v7` apenas para as dimensões qualitativas, **mas exigir que o determinístico (`check-story --draft`) zere 100% dos avisos antes de fechar o rascunho** (ou rodar o ajuste determinístico *antes/depois* do gate sem contar no limite de 3 tentativas qualitativas).
   - Corrigir nos exemplos/templates de quiz o campo `hintPt` das questões `listening`: os juízes cegos apontaram em múltiplas rodadas (de ambas as versões) que `hintPt` reproduzia literalmente a frase em chinês do áudio.

