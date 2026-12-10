# Tokens, léxico e etimologia

O diferencial do WenDu: ao tocar em qualquer palavra, o leitor vê **duas camadas de explicação em PT-BR**, a da palavra e a de cada caractere.

## 1. Arquivos da história

**História curta:** um único `src/data/stories/<slug>.ts` com metadados + capítulos.
**História longa:** `src/data/stories/<slug>.ts` só com os metadados, e os capítulos em `<nome>-part1.ts`, `-part2.ts` (`export const X_PART1: StoryChapter[]`), juntados com `chapters: [...X_PART1, ...X_PART2]`.

Metadados obrigatórios em histórias novas:
```ts
export const STORY_X: Omit<Story, "hskDistribution" | "totalWords" | "totalUniqueWords"> = {
  id: "story-13",                 // próximo id livre
  slug: "meu-slug",
  titleZh: "…", titlePinyin: "…", titlePt: "…", subtitlePt: "…", synopsisPt: "…",
  category: "Mistério & Suspense", // ver StoryCategory em src/types/story.ts
  targetHsk: 1,
  pedagogicalStep: 1.5,            // obrigatório (validação por degrau)
  themeWords: ["机器人"],          // opcional (máx. 3%, ver hsk-steps.md)
  targetRule: { descriptionPt: "Degrau 1.5: ≥ 88% HSK 1 · ≤ 12% HSK 2", minBasePercentage: 88, maxAbovePercentage: 12 },
  estimatedMinutes: 16,
  tags: ["…"],
  chapters: [ … ],
};
```
Depois **registre** a história: adicione o import e o item em `RAW_STORIES` em `src/data/stories-raw.ts`.

Campos de cada capítulo: `id: "ch-<n>"`, `chapterNumber`, `titleZh`, `titlePinyin`, `titlePt`, `summaryPt`, `estimatedMinutes`, `audioUrl: "/audio/stories/<slug>/ch-<n>.mp3"`, `audioDurationMs: 0`, `voiceName: "zh-CN-XiaoxiaoNeural"` (ou `zh-CN-YunxiNeural`), `hskDistribution: []`, `targetWords`, `reviewWords`, `keyVocabulary`, `sentences`, `comprehensionQuiz`.

## 2. Frases com `makeSentence` + `tokenize`

Copie o helper `makeSentence` de uma história existente (ex.: `tempo-loja-part1.ts`). Cada token é uma string que **precisa existir em `WORD_LEXICON`**. Se faltar, o `tokenize` lança `Missing WORD_LEXICON entry`.

```ts
makeSentence(
  "mx1-s4",                                           // id único (prefixo da história + capítulo)
  ["他的", "左手", "上", "有", "一只", "手表", "。"],     // tokens (a segmentação define as palavras)
  "Tā de zuǒshǒu shàng yǒu yì zhī shǒubiǎo.",          // pinyin com sandhi correto
  "No pulso esquerdo dele há um relógio.",            // tradução natural
  "Dele mão-esquerda sobre tem um relógio.",          // tradução literal estrutural
  [{ pattern: "Classificador 只 para relógios", explanationPt: "…", hskLevel: 1 }] // grammarNotes (opcional)
)
```
- Para leitura polifônica diferente da do léxico: `{ hanzi: "得", override: { pinyin: "děi", meaningPt: "precisar" } }`.
- Use `grammarNotes` nas frases que introduzem uma estrutura nova ou difícil.
- O texto já aprovado no rascunho (Etapa 5) **não muda** nesta etapa. Se precisar mudar, volte às revisões.

## 3. Camada da palavra: `WORD_LEXICON`

Adicione as palavras novas no bloco `Object.assign(WORD_LEXICON, { … })` de `src/data/word-lexicon.ts`, com o helper `e(pinyin, hskLevel, meaningPt, partOfSpeech, compoundLogicPt)`:
```ts
"电脑": e("diànnǎo", 1, "computador", "substantivo", "Formada por 电 (eletricidade) + 脑 (cérebro) → 'cérebro elétrico', ou seja, computador."),
```
- `hskLevel`: nível **oficial HSK 3.0** da palavra. Não rebaixe o nível para passar na meta.
- `compoundLogicPt`: **de quais partes a palavra é formada e por que juntas significam isso**. Para palavras de 1 caractere, explique o radical/componente (`"Radical 口 (boca) + fonético 曷 → ato de beber."`).
- Antes de criar, procure se já existe uma entrada para não duplicar.

## 4. Camada do caractere: `CHARACTER_DICTIONARY`

Todo caractere novo da história ganha uma entrada rica em `src/data/character-dictionary.ts`. O fallback `getCharacterEtymology` é só uma rede de segurança e não substitui a entrada.
```ts
"脑": {
  char: "脑", pinyin: "nǎo", hskLevel: 1,
  isolatedMeaningPt: "cérebro / mente / cabeça",
  formationExplanationPt: "Composto fono-semântico: radical 月 (肉, carne/órgão) à esquerda + 亠/凶 à direita representando a cabeça e a fontanela.",
  components: [
    { symbol: "月 (肉)", pinyin: "ròu", meaningPt: "carne / órgão do corpo", role: "semântico" },
    { symbol: "亠+凶", pinyin: "", meaningPt: "cabeça / fontanela", role: "pictográfico" },
  ],
},
```
`role`: `"semântico" | "fonético" | "pictográfico" | "estrutural"`. Seja fiel à etimologia real. Se houver dúvida, diga "tradicionalmente interpretado como" em vez de inventar.

