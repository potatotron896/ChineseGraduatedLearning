# Mini-desafio de compreensão (`comprehensionQuiz`)

Todo capítulo termina com um quiz de **3 perguntas, sempre com áudio** da narração do próprio capítulo. Se `comprehensionQuiz` for omitido, o app gera 3 desafios automaticamente, mas o quiz autoral é o padrão em histórias novas.

## Áudio por id de frase (sem copiar milissegundos)

Ligue cada pergunta a uma frase com `audioSentenceId` (e, se quiser um trecho maior, `audioSentenceEndId`). O `build-story.mjs` preenche `audioStartMs`/`audioEndMs` com os timestamps reais depois de gerar o áudio. **Não preencha milissegundos à mão.**

```ts
comprehensionQuiz: [
  {
    id: "q1",
    type: "listening",
    audioSentenceId: "qf1-s12",
    promptPt: "Ouça o trecho. Por que Anna não abre a porta?",
    hintPt: "门外的声音很像汤姆，可是小黑一直叫。",   // Hanzi como dica ("Ver Hanzi")
    options: [ { id: "a", labelPt: "…" }, { id: "b", labelPt: "…" }, { id: "c", labelPt: "…" } ],
    correctOptionId: "b",
    explanationPt: "…",
  },
  // q2: comprehension · q3: cloze
],
```

## As 3 perguntas

1. **Compreensão auditiva (`type: "listening"`), obrigatória:** uma frase real do capítulo via `audioSentenceId`. `promptPt` pede para ouvir e responder sobre significado/contexto, o Hanzi vai em `hintPt` e **sem `promptZh`** (entregaria a resposta).
2. **Interpretação (`type: "comprehension"`):** eventos ou motivações do capítulo, com `promptZh` + `promptPinyin` no nível da história, `promptPt`, 3–4 `options` plausíveis, `explanationPt` clara e `audioSentenceId` da frase-chave. Boa oportunidade para testar a **lógica** da história ("por que o robô não entra?").
3. **Lacuna (`type: "cloze"`):** uma frase real com uma `targetWord` trocada por `____`, `targetVocab` preenchido (para salvar no SRS com 1 clique) e `audioSentenceId` da frase.

O `check-story.mjs` e o `build-story.mjs` avisam se falta pergunta `listening`, se um `audioSentenceId` não existe, se uma `listening` tem `promptZh`, se uma `cloze` está sem `targetVocab` ou se o `correctOptionId` não está nas opções.

