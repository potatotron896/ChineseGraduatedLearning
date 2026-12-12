---
name: create-story
description: Protocolo oficial para criar, continuar, revisar ou editar histórias e capítulos de leitura graduada em Mandarim (HSK 3.0) no app WenDu (文读). Cobre briefing e bíblia do mundo, coerência narrativa (sem furos de enredo), naturalidade gramatical (anti-translationese), metas de vocabulário por degrau pedagógico (1.0–3.0), etimologia em PT-BR por palavra e caractere, áudio neural sincronizado e quiz com áudio. Use sempre que o usuário pedir uma história, capítulo, continuação, tradução ou ajuste de texto em chinês no WenDu.
---

# Skill: Criação de Histórias Graduadas (`create-story`)

Use esta skill sempre que o usuário pedir para **criar, continuar, traduzir, expandir ou editar** uma história ou capítulo em Mandarim no **WenDu (文读)**.

## Princípios inegociáveis

1. **A história tem que fazer sentido.** Nenhum personagem age contra a própria lógica, e nenhuma cena contradiz as regras do mundo ou os capítulos anteriores. Um furo de enredo é pior que um erro de gramática.
2. **Gramática nativa e 100% correta primeiro, matemática HSK depois.** Escreva como um nativo e só depois ajuste o vocabulário. **A correção gramatical e a naturalidade têm prioridade absoluta sobre a % de HSK:** nunca mutile uma frase cortando partículas obrigatórias (`着`, `了`, `把`, `就`, `该`) ou criando *translationese* só para ganhar décimos na porcentagem. Se faltar margem de HSK 1, dilua com frases curtas naturais do nível; nunca sacrifique a gramática.
3. **Uma variável por vez.** Ou sobe a gramática, ou sobe o vocabulário, nunca os dois juntos (ver degraus).
4. **Se a justificativa não cabe no vocabulário do nível, mude o enredo.** Nunca corte o motivo de uma ação só porque as palavras são difíceis, e **nunca invente compostos literais ou termos vagos** (ex.: `*大电`, `*电房间`, `*小地方` para peças) para driblar o `check-story.mjs` — se não existe em mandarim natural do degrau, adapte a cena ou use `@theme` (até 3%).
5. **Ninguém revisa o próprio texto sozinho.** Coerência e naturalidade são validadas em fases separadas por subagentes independentes (com isolamento anti-viés).
6. **Os números vêm do script.** Porcentagens de HSK, contagens e limites saem do `check-story.mjs` e do `build-story.mjs`, nunca de estimativa "de cabeça".

## Mapa de arquivos

| O quê | Onde |
|---|---|
| Bíblia da série + rascunhos | `content/stories/<slug>/bible.md`, `content/stories/<slug>/ch-<n>.draft.txt` |
| Metadados da história | `src/data/stories/<slug>.ts` (histórias longas dividem os capítulos em `<nome>-part1.ts`, `-part2.ts`) |
| Registro da história | import + item no array `RAW_STORIES` em `src/data/stories-raw.ts` |
| Léxico de palavras (nível HSK, significado, `compoundLogicPt`) | `WORD_LEXICON` em `src/data/word-lexicon.ts` |
| Etimologia de caracteres | `CHARACTER_DICTIONARY` em `src/data/character-dictionary.ts` |
| Metas de cada degrau (fonte única) | `STEP_SPECS` em `scripts/lib/story-core.mjs` |
| Rubrica e histórico das validações | `evals/rubrics/draft-rubric.md`, `evals/record-draft-eval.mjs`, `evals/results/history.jsonl` |
| Saída do build | `src/data/stories-index.json`, `public/data/stories/<slug>/<chapterId>.json`, `public/audio/stories/<slug>/<chapterId>.mp3` (+ `.timings.json`) |

> [!IMPORTANT]
> No PowerShell, chame os scripts com `node` direto: `npm run x -- --flag` perde as flags.

## Referências (leia na etapa indicada)

- [references/hsk-steps.md](references/hsk-steps.md): degraus, metas de vocabulário, tamanho dos capítulos e das frases.
- [references/coherence.md](references/coherence.md): regras de coerência narrativa e o teste "por que ele simplesmente não...?".
- [references/narrative-craft.md](references/narrative-craft.md): palavras-alvo, padrão repetido, mostrar sem dizer.
- [references/grammar-checklist.md](references/grammar-checklist.md): as 5 regras sintáticas e os polifônicos.
- [references/tokens-and-etymology.md](references/tokens-and-etymology.md): como escrever o `.ts`, o léxico e a etimologia.
- [references/quiz.md](references/quiz.md): quiz com áudio via `audioSentenceId`.
- [references/reviewer-prompts.md](references/reviewer-prompts.md): prompts dos subagentes revisores (Juiz A e Juiz B).
- [references/series-bible-template.md](references/series-bible-template.md): modelo da bíblia da série.
- `evals/rubrics/draft-rubric.md`: critérios de aprovação, escala de notas (`coherence`, `naturalness`) e formato JSON de registro.

---

## Fluxo (siga na ordem; ⏸ = pare e espere a aprovação do usuário)

### Etapa 0: Entrada
Descubra se é **história nova** ou **continuação**, qual o **degrau** (`1`, `1.5`, `2`, `2.5`, `3`), o tema/gênero e o número de capítulos. Se for continuação, leia **antes de tudo** `content/stories/<slug>/bible.md` e o resumo dos capítulos anteriores. Se a história ainda não tem bíblia, crie uma a partir do `.ts` existente. Pergunte o que faltar.

### Etapa 1: Briefing + bíblia do mundo ⏸
Leia `hsk-steps.md`, `coherence.md` e `narrative-craft.md`. Crie ou atualize `content/stories/<slug>/bible.md` a partir de `series-bible-template.md` e mostre ao usuário:
- **Regras do mundo**: o que é possível e o que não é.
- **Ficha de cada personagem e antagonista**: o que quer, o que pode e o que não pode fazer (o "não pode" é sempre justificado).
- **Briefing do capítulo**: número/título, evento, degrau, personagens, palavras-alvo novas, palavras de revisão, padrão repetido escolhido e gancho final.
- **Teste prévio** "por que ele simplesmente não...?" aplicado ao enredo planejado (ver `coherence.md`).

Só siga depois que o usuário aprovar.

### Etapa 2: Rascunho em texto puro
Escreva o capítulo **só em hanzi**, uma frase por linha, em `content/stories/<slug>/ch-<n>.draft.txt`, com o cabeçalho:

```
@story <slug>
@chapter <n>
@step 1.5
@target 词一 词二 词三
@review 词四 词五
// opcional: palavra temática inevitável acima do nível
@theme 机器人
```
Linhas iniciadas por `//` são comentários.

Ainda não monte tokens, pinyin nem etimologia. Separar as palavras com espaços (`我 今天 在 茶馆 喝茶 。`) deixa a contagem mais precisa.

### Etapa 3: Revisão de coerência narrativa (Juiz A — leitor cético)
Leia `evals/rubrics/draft-rubric.md` e `references/reviewer-prompts.md` §1. Use `invoke_subagent` (`research`) passando a bíblia, os resumos dos capítulos anteriores, o rascunho em chinês e uma tradução PT rápida.
- Foque **exclusivamente** em lógica, motivação dos personagens, regras do mundo e causalidade (sem cortar explicações por tamanho/HSK).
- Corrija **todos** os furos apontados ou rebata com justificativa que **já está no texto**. Repita até obter **`criticalPlotHoles = 0`** e **`coherence ≥ 4.0`**.

### Etapa 4: Revisão gramatical e naturalidade (você + Juiz B — revisor nativo)
1. Faça você mesmo a auditoria de `grammar-checklist.md`.
2. Rode `invoke_subagent` (`research`) com `references/reviewer-prompts.md` §2 passando **só o chinês** (sem tradução, para evitar viés do português). Aplique as correções mantendo o sentido e o enredo já validados na Etapa 3 até obter **`naturalness ≥ 4.5`** e **`0 erros gramaticais`**.

### Etapa 5: Checagem de vocabulário e tamanho ⏸
Rode o script determinístico no rascunho:
```
node scripts/check-story.mjs --draft=content/stories/<slug>/ch-<n>.draft.txt --json
```
(Use também sem `--json` ou com `--verbose` para inspecionar `⬆️ Acima do nível`, `🆕 Fora do WORD_LEXICON` e `📚 Já introduzidas antes`.)
Ajuste o texto até sair **0 avisos (`pass: true`)** dentro das metas do degrau — **sem nunca sacrificar a correção gramatical** para bater a porcentagem (se faltar folga em HSK 1, adicione frases curtas naturais em HSK 1 em vez de cortar partículas gramaticais).

> [!WARNING]
> Mudou frases para bater a meta de HSK ou tamanho? **Revalide obrigatoriamente** as frases alteradas com Juiz A (§1) e o **capítulo inteiro** com Juiz B (§2, exigindo `naturalness ≥ 4.5` e `0 erros gramaticais`) antes de registrar no histórico e fechar o rascunho. Simplificar vocabulário na Etapa 5 é a principal fonte de *translationese* e compostos artificiais.

**Registro obrigatório no histórico:**
Salve o JSON da validação em `evals/results/draft-eval-output.json` (seguindo `evals/rubrics/draft-rubric.md`) e execute:
```
node evals/record-draft-eval.mjs --input=evals/results/draft-eval-output.json
```

Mostre ao usuário o relatório de vocabulário, as notas de coerência/mandarim e o texto final em chinês. Só tokenize depois da aprovação.

### Etapa 6: Tokens, léxico e etimologia
Siga `tokens-and-etymology.md`: adicione as palavras novas ao `WORD_LEXICON` e os caracteres novos ao `CHARACTER_DICTIONARY` (com etimologia rica), escreva os `makeSentence(...)` com pinyin, tradução, tradução literal e `grammarNotes`, defina `pedagogicalStep` (e `themeWords`, se houver) e registre a história em `stories-raw.ts`. Depois valide:
```
node scripts/check-story.mjs --slug=<slug>
```

### Etapa 7: Quiz com áudio
Siga `quiz.md`: 3 perguntas por capítulo, sempre ligadas a frases via `audioSentenceId` (sem copiar milissegundos à mão).

### Etapa 8: Build e relatório final
```
node scripts/build-story.mjs --slug=<slug>
```
O build gera o áudio, os timestamps e preenche o áudio do quiz. Corrija qualquer `⚠️`, atualize a bíblia (seção de continuidade) e responda com o **relatório final**:

```
## <título> — Capítulo <n> (degrau <x>)
- Frases: N · Hanzi: N · Distribuição: HSK1 x% | HSK2 y% | ...
- Palavras-alvo: 词:7, 词:5 ... · Revisão: 词:3 ...
- Padrão repetido: <qual>
- Mostrar sem dizer: <3 exemplos>
- Validação (rascunho): Coerência X/5 (0 furos críticos) · Mandarim Y/5 · HSK ✅
- Coerência: <furos apontados pelo Juiz A e como foram resolvidos>
- Gramática: <principais correções do Juiz B>
- Avisos restantes: nenhum / <lista justificada>
```

## Edição de histórias existentes
Para mudanças pontuais, pule as Etapas 1–2. Ainda assim, **toda frase alterada** passa pelas Etapas 3–5 (coerência contra a bíblia → mandarim → % HSK) e a história é revalidada com `check-story.mjs --slug` e `build-story.mjs --slug`. Histórias antigas sem `pedagogicalStep` são validadas pelo `targetRule` (modo legado); se não tiverem registro `draft-gate` em `history.jsonl`, rode uma auditoria do Juiz B no texto antes de editar. Ao reescrever uma delas, adicione `pedagogicalStep`.
