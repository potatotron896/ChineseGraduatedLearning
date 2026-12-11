# Rubrica do Eval Gate de Rascunho — WenDu (文读)

Use esta rubrica durante a criação de capítulos (Etapa 3 da skill `create-story`) para validar o rascunho em texto puro (`ch-<n>.draft.txt`) em um **ciclo de até 3 tentativas** antes da aprovação do usuário e da tokenização.

Todos os resultados das tentativas são registrados em `evals/results/history.jsonl` (tipo `draft-gate`) via `evals/record-draft-eval.mjs` para acompanhar a evolução da qualidade e alimentar métricas públicas do WenDu.

---

## Regra de isolamento (anti-viés)

Em cada tentativa do Eval Gate, execute os 3 avaliadores **em paralelo**:

1. **Grader Determinístico (Script):** `node scripts/check-story.mjs --draft=<arquivo> --json` — valida **% de cada HSK**, contagem de frases/hanzi, limite por frase, palavras-alvo (`@target`) e revisão (`@review`). Nunca estime % HSK de cabeça.
2. **Juiz A — Coerência Narrativa (`coherence`):** subagente `research` lendo `bible.md`, resumos anteriores, rascunho em chinês e tradução PT rápida.
3. **Juiz B — Mandarim & Ritmo (`naturalness` + `rhythm`):** subagente `research` lendo **apenas o texto em chinês** (sem tradução em português), para detectar *translationese* real e julgar a cadência nativa.

---

## Critérios de aprovação da tentativa (`pass`)

Uma tentativa é **APROVADA** somente quando **todos** os critérios abaixo passam simultaneamente:

- **Determinístico (`hskCompliance`):** `0` avisos no `check-story.mjs --draft` (`pass: true`).
- **Coerência (`coherence`):** nota **≥ 4.0/5.0** e **0 furos críticos** (`criticalPlotHoles: 0`).
- **Qualidade do Mandarim (`naturalness`):** nota **≥ 4.0/5.0**.
- **Ritmo do Capítulo (`rhythm`):** nota **≥ 4.0/5.0**.

### Regras do loop (máximo 3 tentativas)
- **Saída antecipada (*early exit*):** passou na tentativa 1 ou 2 → encerra o loop imediatamente e registra o resultado.
- **Nova tentativa:** se qualquer critério falhar, corrija **todos** os pontos levantados (coerência + mandarim + ritmo + HSK) em bloco antes de rodar a próxima tentativa.
- **Política de escape (após 3 tentativas):** se a 3ª tentativa ainda não passar, **registre o histórico das 3 tentativas** com `finalPass: false`, pare no ⏸ e apresente ao usuário a tabela de evolução + as pendências restantes para decisão.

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

### 3. `rhythm` — Ritmo do Capítulo
- **5:** Cadência envolvente do início ao gancho final. Alterna bem narração, ação e diálogo; varia a extensão e a estrutura das frases dentro do teto do degrau (sem "lista de compras" de frases idênticas); controla tensão e respiro; o clímax e o gancho final têm espaço para acontecer sem parecer apressados nem enrolados.
- **3:** Leitura funcional, mas com trechos monótonos (muitas frases seguidas com a mesma estrutura/tamanho), excesso de narração expositiva sem diálogo ou final levemente apressado/estendido.
- **1:** Ritmo quebrado: bloco repetitivo e cansativo, cena inteira sem progressão dramática ou corte abrupto sem gancho.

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
        "rhythm": 4.0,
        "criticalPlotHoles": 0,
        "issues": [
          { "dimension": "naturalness", "detail": "s12: ordem temporal após o verbo; mover 昨天 para antes do sujeito/verbo." }
        ]
      },
      "changesSummary": "Substituídas 2 palavras HSK 3 por equivalentes HSK 1-2, adicionada 5ª ocorrência de 决定 e corrigida ordem STPVO em s12."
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
        "rhythm": 4.5,
        "criticalPlotHoles": 0,
        "issues": []
      },
      "changesSummary": ""
    }
  ]
}
```

