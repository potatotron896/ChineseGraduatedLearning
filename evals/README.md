# Evals — WenDu (文读)

Sistema leve de avaliação de qualidade das histórias graduadas em Mandarim, dividido em **3 frentes** (sem precisar de chave de API externa):

0. **Eval Gate de Rascunho (durante a criação, até 3 tentativas):** antes de tokenizar, valida o `.draft.txt` em loop de até 3 rodadas combinando `check-story.mjs --draft --json` (% de cada HSK e metas de tamanho) + subagentes juízes isolados (`coherence`, `naturalness` e `rhythm` em `evals/rubrics/draft-rubric.md`), gravando todas as tentativas como `type: "draft-gate"` em `evals/results/history.jsonl`.
1. **Etapa 1 — Determinística pós-build (Node, custo zero):** transforma as regras pedagógicas de `scripts/lib/story-core.mjs`, cobertura de léxico/etimologia, integridade de frases e estrutura do quiz em notas de `0–100`, salva no histórico (`evals/results/history.jsonl`) e compara contra a rodada anterior.
2. **Etapa 2 — Qualitativa pós-build (pela própria IDE):** o agente/subagentes da IDE avaliam naturalidade do mandarim, coerência narrativa, qualidade do quiz e tradução/etimologia usando a rubrica fixa (`evals/rubrics/story-rubric.md`) e gravam o JSON no mesmo histórico.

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

### Eval Gate de Rascunho (durante a criação do capítulo)
1. Valide o rascunho em JSON:
   ```powershell
   node scripts/check-story.mjs --draft=content/stories/<slug>/ch-<n>.draft.txt --json
   ```
2. Rode os juízes de coerência (`bible.md` + chinês + PT) e mandarim/ritmo (**só chinês**) seguindo `evals/rubrics/draft-rubric.md` (até 3 tentativas).
3. Registre o resultado das tentativas no histórico:
   ```powershell
   node evals/record-draft-eval.mjs --input=evals/results/draft-eval-output.json
   ```

## Critérios de aprovação
- **Eval Gate de Rascunho (`pass`):** `0` avisos determinísticos (% HSK / tamanho / alvos), `coherence` ≥ **4.0/5.0** (com `0` furos críticos), `naturalness` ≥ **4.0/5.0** e `rhythm` ≥ **4.0/5.0** (em até 3 tentativas).
- **Determinístico (`pass`):** zero avisos pedagógicos, zero avisos de quiz, zero frases incompletas, 100% de cobertura no léxico/dicionário e nota geral ≥ **85/100**.
- **Qualitativo (`pass`):** todas as 4 dimensões (`naturalness`, `coherence`, `quizQuality`, `ptAndEtymology`) ≥ **4.0/5.0**.

---

## Testando a evolução da skill `create-story`
Use os 3 briefings fixos em `evals/datasets/skill-benchmark.md` (degraus `1.0`, `1.5` com mini-bíblia e `2.0` com `themeWords`) para comparar versões da skill sempre com o mesmo input e detectar melhorias ou regressões.
