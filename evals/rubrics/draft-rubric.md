# Rubrica de Validação de Rascunho — WenDu (文读)

Use esta rubrica durante a criação de capítulos (Etapas 3, 4 e 5 da skill `create-story`) para validar o rascunho em texto puro (`ch-<n>.draft.txt`) em **fases separadas**, antes da aprovação do usuário e da tokenização.

Todos os resultados finais das rodadas são registrados em `evals/results/history.jsonl` (tipo `draft-gate`) via `evals/record-draft-eval.mjs` para acompanhar a evolução da qualidade e alimentar métricas públicas do WenDu.

---

## Regra de isolamento e ordem por fases

Execute as validações **em fases sequenciais** (uma por vez, sem competir entre si):

1. **Etapa 3 — Juiz A (Coerência Narrativa, `coherence`):** subagente `research` lendo `bible.md`, resumos anteriores, rascunho em chinês e tradução PT rápida. Repita até zerar furos críticos (`criticalPlotHoles: 0` e `coherence ≥ 4.0`).
2. **Etapa 4 — Juiz B (Qualidade do Mandarim, `naturalness`):** subagente `research` lendo **apenas o texto em chinês** (sem tradução em português), para detectar *translationese* real. Repita até **`naturalness ≥ 4.5`** e **`0` erros gramaticais**.
3. **Etapa 5 — Grader Determinístico (Script):** `node scripts/check-story.mjs --draft=<arquivo> --json` — valida **% de cada HSK**, contagem de frases/hanzi, limite por frase, palavras-alvo (`@target`) e revisão (`@review`) até **0 avisos** (`pass: true`), **sem nunca sacrificar a correção gramatical** (se precisar de folga em HSK 1, dilua com frases curtas naturais em vez de cortar partículas).
4. **Revalidação pós-HSK (se a Etapa 5 alterou frases):** rode uma checagem rápida com Juiz A e Juiz B nas frases modificadas para garantir que os ajustes de HSK não criaram furos nem *translationese*.

---

## Critérios de aprovação final (`pass`)

O rascunho é **APROVADO** quando **todos** os critérios abaixo passam:

- **Coerência (`coherence`):** nota **≥ 4.0/5.0** e **0 furos críticos** (`criticalPlotHoles: 0`).
- **Qualidade do Mandarim (`naturalness`):** nota **≥ 4.5/5.0**, **0 erros gramaticais** e **0 termos inventados**. (Precedência: correção gramatical e naturalidade > % de HSK.)
- **Determinístico (`hskCompliance`):** `0` avisos no `check-story.mjs --draft` (`pass: true`).

---

## Dimensões Qualitativas e Escala (1 a 5)

### 1. `coherence` — Coerência Narrativa
- **5:** Enredo sólido e causal (cada cena decorre da anterior). Protagonista e antagonista agem com motivação clara e consistente com `bible.md` e capítulos anteriores. Passa integralmente no teste *"por que ele simplesmente não...?"*. Toda limitação ou pista usada já foi mostrada no texto chinês.
- **3:** Enredo compreensível, mas apresenta 1–2 conveniências forçadas, saltos de causa ("e então...") ou detalhes que dependem da intenção do autor fora do texto.
- **1:** Furo de enredo grave, contradição com as regras do mundo ou ação inexplicável de personagem.

### 2. `naturalness` — Qualidade do Mandarim (Anti-translationese)
- **5:** Mandarim idiomático, natural e adequado ao degrau HSK. Nenhuma frase soa traduzida literalmente do português; ordem STPVO correta, uso natural de `了`/`着`/`过`, classificadores, `不`/`没`, `的`/`得`/`地`, `在/去/来`, polifônicos sem ambiguidade e padrão repetido orgânico.
- **3:** Gramaticalmente aceitável, mas com 2–4 frases rígidas, com cara de livro didático ou influenciadas pela sintaxe do português.
- **1:** *Translationese* evidente ou erros gramaticais graves que confundem um leitor nativo.

---

## Formato JSON obrigatório para registro (`evals/record-draft-eval.mjs`)

Salve em `evals/results/draft-eval-output.json` e execute:

```powershell
node evals/record-draft-eval.mjs --input=evals/results/draft-eval-output.json
```

```json
{
  "slug": "a-ultima-chave-do-sexto-andar",
  "chapterId": "ch-11",
  "step": 1.5,
  "evaluator": "ide-subagents",
  "maxAttempts": 3,
  "attempts": [
    {
      "attempt": 1,
      "deterministic": {
        "pass": false,
        "warningsCount": 2,
        "sentenceCount": 36,
        "totalHanzi": 420,
        "distribution": [
          { "level": 1, "count": 260, "percentage": 86.7 },
          { "level": 2, "count": 35, "percentage": 11.7 },
          { "level": 3, "count": 5, "percentage": 1.7 }
        ],
        "warnings": [
          "HSK 3+: 1.7% (meta ≤ 1%)",
          "Palavra-alvo \"决定\" apareceu 4x (mínimo 5)"
        ]
      },
      "qualitative": {
        "coherence": 4.0,
        "naturalness": 3.5,
        "criticalPlotHoles": 0,
        "issues": [
          { "dimension": "naturalness", "detail": "s12: ordem temporal após o verbo; mover 昨天 para antes do sujeito/verbo." }
        ]
      },
      "changesSummary": "Corrigida ordem STPVO em s12 (Etapa 4), substituídas 2 palavras HSK 3 por equivalentes HSK 1-2 e adicionada 5ª ocorrência de 决定 (Etapa 5)."
    },
    {
      "attempt": 2,
      "deterministic": {
        "pass": true,
        "warningsCount": 0,
        "sentenceCount": 36,
        "totalHanzi": 418,
        "distribution": [
          { "level": 1, "count": 266, "percentage": 88.7 },
          { "level": 2, "count": 34, "percentage": 11.3 }
        ],
        "warnings": []
      },
      "qualitative": {
        "coherence": 4.5,
        "naturalness": 4.5,
        "criticalPlotHoles": 0,
        "issues": []
      },
      "changesSummary": ""
    }
  ]
}
```

