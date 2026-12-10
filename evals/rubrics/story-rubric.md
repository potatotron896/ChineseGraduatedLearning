# Rubrica Qualitativa de Evals — WenDu (文读)

Use esta rubrica na **Etapa 2 (IDE LLM-as-a-Judge)** para avaliar capítulos de forma consistente e comparável ao longo do tempo.

## Regra de isolamento (anti-viés)
1. **Naturalidade do Mandarim (`naturalness`)** deve ser avaliada lendo **apenas o campo `chineseOnly`** (sem a tradução em português), para detectar *translationese* real.
2. **Coerência (`coherence`), Quiz (`quizQuality`) e PT/Etimologia (`ptAndEtymology`)** devem ser avaliados com o pacote completo (`sentences`, `quiz` e `bible`, quando existir).

---

## Dimensões e Escala (1 a 5)

**Critério de aprovação (`pass`):** todas as 4 dimensões com nota **≥ 4.0**.

### 1. `naturalness` — Naturalidade do Mandarim
- **5:** Mandarim idiomático, fluente e compatível com o degrau HSK. Nenhuma frase soa traduzida literalmente do português; uso correto de aspectos (`了`/`着`/`过`), classificadores, `在/去/来`, `把/被` (quando no nível) e ritmo natural de diálogo/narração.
- **3:** Compreensível, mas apresenta 2–4 frases rígidas, ordem sintática influenciada pelo português ou conectivos artificiais.
- **1:** Claramente *translationese* ou com erros gramaticais graves que confundem um leitor nativo.

### 2. `coherence` — Coerência Narrativa
- **5:** Enredo sólido, personagens agem com motivação clara e consistente com `bible.md` (se existir) e com capítulos anteriores. Passa no teste *"por que ele simplesmente não...?"* sem furos.
- **3:** Enredo funciona no geral, mas tem 1–2 conveniências forçadas ou detalhes mal justificados.
- **1:** Furo de enredo evidente, contradição com regras do mundo ou ação inexplicável de personagem.

### 3. `quizQuality` — Qualidade Pedagógica do Quiz
- **5:** Perguntas claras, alinhadas aos eventos/vocabulário-chave do capítulo; distratores plausíveis (não óbvios demais nem ambíguos); explicações (`explanationPt`) ensinam o porquê; pergunta `listening` não entrega a resposta no enunciado.
- **3:** Quiz funcional, mas com 1 pergunta óbvia, distrator fraco ou explicação rasa.
- **1:** Quiz ausente, ambíguo (mais de uma correta), resposta errada ou que entrega a resposta.

### 4. `ptAndEtymology` — Tradução PT-BR & Notas Pedagógicas
- **5:** Tradução em PT-BR natural e fiel ao sentido (sem soar robótica); `literalPt` (quando presente) ajuda a entender a estrutura chinesa; `grammarNotes` precisas e úteis para o degrau.
- **3:** Tradução correta no sentido, mas engessada em vários trechos ou com notas gramaticais genéricas/incompletas.
- **1:** Erros de tradução, PT-BR artificial ou explicações gramaticais incorretas.

---

## Formato JSON obrigatório para registro (`evals/record-judge.mjs`)

```json
{
  "slug": "a-ultima-chave-do-sexto-andar",
  "chapterId": "ch-1",
  "evaluator": "ide-agent",
  "scores": {
    "naturalness": 4.5,
    "coherence": 4.5,
    "quizQuality": 4.0,
    "ptAndEtymology": 4.5
  },
  "issues": [
    {
      "dimension": "naturalness",
      "detail": "s14: frase soa levemente traduzida do PT; preferir ordem temporal antes do verbo."
    }
  ]
}
```
