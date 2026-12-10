# Evals — WenDu (文读)

Sistema leve de avaliação de qualidade das histórias graduadas em Mandarim, dividido em **2 etapas** (sem precisar de chave de API externa):

1. **Etapa 1 — Determinística (Node, custo zero):** transforma as regras pedagógicas de `scripts/lib/story-core.mjs`, cobertura de léxico/etimologia, integridade de frases e estrutura do quiz em notas de `0–100`, salva no histórico (`evals/results/history.jsonl`) e compara contra a rodada anterior.
2. **Etapa 2 — Qualitativa (pela própria IDE):** o agente/subagentes da IDE avaliam naturalidade do mandarim, coerência narrativa, qualidade do quiz e tradução/etimologia usando a rubrica fixa (`evals/rubrics/story-rubric.md`) e gravam o JSON no mesmo histórico.

---

## Como usar

> No PowerShell, prefira chamar com `node` direto quando passar flags (`--slug`, `--chapter`, etc.).

### Etapa 1 — Rodar eval determinístico
```powershell
# Avalia todas as histórias, salva no histórico e gera latest-report.md
node evals/run.mjs

# Avalia apenas uma história ou capítulo
node evals/run.mjs --slug=a-ultima-chave-do-sexto-andar
node evals/run.mjs --slug=a-ultima-chave-do-sexto-andar --chapter=ch-1

# Rodar sem gravar no histórico
node evals/run.mjs --no-save

# Apenas regenerar o relatório Markdown a partir do history.jsonl
node evals/run.mjs --report
```

### Etapa 2 — Rodar eval qualitativa pela IDE (sem API)
1. Peça no chat da IDE:
   > *"Rode a eval qualitativa de `<slug>` capítulo `<chapterId>` usando `evals/rubrics/story-rubric.md` e registre o resultado."*
2. O agente vai:
   - Exportar o pacote limpo com `node evals/run.mjs --export-judge --slug=<slug> --chapter=<chapterId>` (gera `evals/results/judge-input.json`, separando `chineseOnly` do restante para evitar viés);
   - Avaliar seguindo `evals/rubrics/story-rubric.md`;
   - Salvar o JSON de saída e registrar com:
     ```powershell
     node evals/record-judge.mjs --input=evals/results/judge-output.json
     ```
3. O resultado aparece consolidado junto com a Etapa 1 em `evals/results/latest-report.md`.

---

## Critérios de aprovação
- **Determinístico (`pass`):** zero avisos pedagógicos, zero avisos de quiz, zero frases incompletas, 100% de cobertura no léxico/dicionário e nota geral ≥ **85/100**.
- **Qualitativo (`pass`):** todas as 4 dimensões (`naturalness`, `coherence`, `quizQuality`, `ptAndEtymology`) ≥ **4.0/5.0**.

---

## Testando a evolução da skill `create-story`
Use os 3 briefings fixos em `evals/datasets/skill-benchmark.md` (degraus `1.0`, `1.5` com mini-bíblia e `2.0` com `themeWords`) para comparar versões da skill sempre com o mesmo input e detectar melhorias ou regressões.
