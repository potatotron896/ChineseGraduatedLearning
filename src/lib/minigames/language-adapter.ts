import type { GameTextToken, LanguageAdapter } from "@/types/minigame";
import { WORD_LEXICON, PUNCTUATION_SET } from "@/data/word-lexicon";
import { CHARACTER_DICTIONARY } from "@/data/character-dictionary";

const zhAdapter: LanguageAdapter = {
  code: "zh",

  lookup(word: string): GameTextToken | null {
    if (!word || PUNCTUATION_SET.has(word) || /^[\s\d.,!?！？，。：:“”""()（）\-—]+$/.test(word)) {
      return null;
    }

    const entry = WORD_LEXICON[word];
    const chars = Array.from(word);
    const components = chars
      .map((ch) => {
        const c = CHARACTER_DICTIONARY[ch];
        if (!c) return null;
        return {
          char: c.char,
          pinyin: c.pinyin,
          meaningPt: c.isolatedMeaningPt,
          formationPt: c.formationExplanationPt,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (entry) {
      return {
        surface: word,
        phonetic: entry.pinyin,
        meaningPt: entry.meaningPt,
        level: entry.hskLevel,
        compoundLogicPt: entry.compoundLogicPt,
        components: components.length > 0 ? components : undefined,
      };
    }

    // Fallback: single character in CHARACTER_DICTIONARY
    if (chars.length === 1 && CHARACTER_DICTIONARY[chars[0]]) {
      const c = CHARACTER_DICTIONARY[chars[0]];
      return {
        surface: word,
        phonetic: c.pinyin,
        meaningPt: c.isolatedMeaningPt,
        level: c.hskLevel,
        compoundLogicPt: c.formationExplanationPt,
        components,
      };
    }

    return null;
  },

  resolveTokens(tokens: string[]): GameTextToken[] {
    return tokens.map((surface) => {
      const found = this.lookup(surface);
      if (found) return found;
      return {
        surface,
        meaningPt: "",
      };
    });
  },
};

const ADAPTERS: Record<string, LanguageAdapter> = {
  zh: zhAdapter,
};

export function getLanguageAdapter(code: string): LanguageAdapter {
  return ADAPTERS[code] ?? zhAdapter;
}

