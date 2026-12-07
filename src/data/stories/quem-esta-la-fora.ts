import type { GrammarNote, Story, StorySentence } from "../../types/story";
import { tokenize, type TokenSpec } from "../word-lexicon";

function makeSentence(
  id: string,
  tokens: TokenSpec[],
  pinyinText: string,
  translationPt: string,
  literalPt: string,
  grammarNotes?: GrammarNote[]
): StorySentence {
  const zhText = tokens.map((t) => (typeof t === "string" ? t : t.hanzi)).join("");
  return {
    id,
    zhText,
    pinyinText,
    translationPt,
    literalPt,
    ...(grammarNotes ? { grammarNotes } : {}),
    startMs: 0,
    endMs: 0,
    tokens: tokenize(id, tokens),
  };
}

export const STORY_QUEM_ESTA_LA_FORA: Omit<Story, "hskDistribution" | "totalWords" | "totalUniqueWords"> = {
  id: "story-12",
  slug: "quem-esta-la-fora",
  titleZh: "门外的人",
  titlePinyin: "Ménwài de rén",
  titlePt: "Quem Está Lá Fora",
  subtitlePt:
    "Em 2029, sob o domínio das máquinas, uma família comum tenta sobreviver no escuro enquanto um robô caçador bate à sua porta.",
  synopsisPt:
    "No futuro sombrio de 2029, David, Anna, a pequena Mia e o cãozinho Xiaohei vivem escondidos em silêncio absoluto. Toda noite, robôs patrulham lá fora procurando sobreviventes. Quando passos param diante da porta e uma voz familiar chama pelo nome de David, apenas o latido do cachorro revela o terror que espera do outro lado.",
  category: "Mistério & Suspense",
  targetHsk: 1,
  targetRule: {
    descriptionPt: "Padrão Foco Total HSK 1: ≥ 90% vocabulário HSK 1 · ≤ 10% HSK 2–3",
    minBasePercentage: 90,
    maxAbovePercentage: 10,
  },
  estimatedMinutes: 4,
  tags: ["Exterminador do Futuro", "Thriller", "Terror Psicológico", "HSK 1"],
  chapters: [
    // =========================================================================
    // CAPÍTULO 1 — 第一章：不要说话 (Não Fale)
    // Meta HSK 1: 30-40 frases, 300-450 hanzi, max 18 hanzi/frase, >= 90% HSK 1
    // Alvo (>=5): 机器人, 声音, 听见, 找, 门
    // =========================================================================
    {
      id: "ch-1",
      chapterNumber: 1,
      titleZh: "第一章：不要说话",
      titlePinyin: "Dì yī zhāng: Búyào shuōhuà",
      titlePt: "Capítulo 1: Não Fale",
      summaryPt:
        "Em uma noite gelada de 2029, David, Anna, a pequena Mia e o cãozinho Xiaohei ficam escondidos no escuro. Quando ouvem passos do lado de fora, um robô para diante da porta — e chama David com a voz de um amigo.",
      estimatedMinutes: 4,
      audioUrl: "/audio/stories/quem-esta-la-fora/ch-1.mp3",
      audioDurationMs: 0,
      voiceName: "zh-CN-XiaoxiaoNeural",
      hskDistribution: [],
      targetWords: ["机器人", "声音", "听见", "找", "门"],
      keyVocabulary: [
        { hanzi: "机器人", pinyin: "jīqìrén", meaningPt: "robô", hskLevel: 3 },
        { hanzi: "声音", pinyin: "shēngyīn", meaningPt: "som / barulho / voz", hskLevel: 2 },
        { hanzi: "听见", pinyin: "tīngjiàn", meaningPt: "ouvir / escutar", hskLevel: 1 },
        { hanzi: "找", pinyin: "zhǎo", meaningPt: "procurar", hskLevel: 1 },
        { hanzi: "门", pinyin: "mén", meaningPt: "porta", hskLevel: 1 },
      ],
      sentences: [
        makeSentence(
          "q1-s1",
          ["二零二九年", "，", "外面", "很", "黑", "，", "也", "很", "冷", "。"],
          "Èr líng èr jiǔ nián, wàimiàn hěn hēi, yě hěn lěng.",
          "Em 2029, lá fora era muito escuro e muito frio.",
          "2029 ano, lado-de-fora muito escuro, também muito frio.",
          [
            {
              pattern: "Leitura de anos + Adjetivo com 很 (hěn)",
              explanationPt:
                "Em Mandarim, anos são lidos dígito por dígito (二零二九年) e adjetivos predicativos simples recebem 很: 很黑 (muito escuro), 很冷 (muito frio).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s2",
          ["晚上", "，", "大卫", "和", "家人", "在", "家里", "。"],
          "Wǎnshang, Dàwèi hé jiārén zài jiā lǐ.",
          "À noite, David e sua família estavam em casa.",
          "Noite, David e família estão casa-dentro."
        ),
        makeSentence(
          "q1-s3",
          ["家里", "有", "三", "个", "人", "：", "大卫", "、", "安娜", "和", "女儿", "米娅", "。"],
          "Jiā lǐ yǒu sān ge rén: Dàwèi, Ānnà hé nǚ'ér Mǐyà.",
          "Havia três pessoas na casa: David, Anna e a filha Mia.",
          "Casa-dentro há três [cl.] pessoas: David, Anna e filha Mia."
        ),
        makeSentence(
          "q1-s4",
          ["他们", "还", "有", "一", "只", "小", "狗", "，", "叫", "小黑", "。"],
          "Tāmen hái yǒu yì zhī xiǎo gǒu, jiào Xiǎohēi.",
          "Eles também tinham um cachorrinho chamado Xiaohei.",
          "Eles ainda têm um [cl. animal] pequeno cachorro, chama-se Xiaohei.",
          [
            {
              pattern: "Classificador 只 (zhī) para animais",
              explanationPt:
                "Cães, gatos e pequenos animais usam o classificador 只 (zhī): 一只小狗 (um cachorrinho).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s5",
          ["今天", "晚上", "，", "他们", "没有", "开灯", "。"],
          "Jīntiān wǎnshang, tāmen méiyǒu kāidēng.",
          "Naquela noite, eles não acenderam a luz.",
          "Hoje noite, eles não acenderam-luz.",
          [
            {
              pattern: "Negação no passado com 没有 (méiyǒu)",
              explanationPt:
                "Para ações que não aconteceram, usa-se 没有 antes do verbo, sem 了 no final: 他们没有开灯.",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s6",
          ["大卫", "关", "了", "门", "，", "坐在", "桌子", "后面", "。"],
          "Dàwèi guān le mén, zuò zài zhuōzi hòumiàn.",
          "David fechou a porta e sentou-se atrás da mesa.",
          "David fechou [aspecto] porta, sentou-se em mesa atrás."
        ),
        makeSentence(
          "q1-s7",
          ["桌子上", "有", "一", "杯", "水", "，", "很", "冷", "。"],
          "Zhuōzi shàng yǒu yì bēi shuǐ, hěn lěng.",
          "Em cima da mesa havia um copo de água, muito fria.",
          "Mesa-em-cima há um copo água, muito fria.",
          [
            {
              pattern: "Classificador 杯 (bēi) para bebidas",
              explanationPt:
                "Líquidos em copos ou xícaras usam sempre o classificador 杯: 一杯水 (um copo de água).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s8",
          ["米娅", "看着", "那", "杯", "水", "，", "没有", "喝", "。"],
          "Mǐyà kànzhe nà bēi shuǐ, méiyǒu hē.",
          "Mia olhava para aquele copo de água, mas não bebeu.",
          "Mia olhando aquele copo água, não bebeu."
        ),
        makeSentence(
          "q1-s9",
          ["现在", "，", "外面", "有", "很", "多", "机器人", "。"],
          "Xiànzài, wàimiàn yǒu hěn duō jīqìrén.",
          "Agora, havia muitos robôs lá fora.",
          "Agora, lado-de-fora há muito muitos robôs."
        ),
        makeSentence(
          "q1-s10",
          ["机器人", "每天", "晚上", "都", "在", "找", "人", "。"],
          "Jīqìrén měitiān wǎnshang dōu zài zhǎo rén.",
          "Todas as noites, os robôs estavam procurando pessoas.",
          "Robôs todo-dia noite todos estão procurando pessoas.",
          [
            {
              pattern: "每天...都... + 在 + Verbo",
              explanationPt:
                "每天 (todo dia) combina com 都 (todos/sempre), e 在 antes do verbo indica ação contínua: 都在找人.",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s11",
          ["大卫", "对", "米娅", "说", "：", "“", "不要", "说话", "，", "不要", "开门", "。", "”"],
          "Dàwèi duì Mǐyà shuō: 'Búyào shuōhuà, búyào kāimén.'",
          "David disse a Mia: 'Não fale, não abra a porta.'",
          "David para Mia disse: 'Não fale, não abra-porta.'",
          [
            {
              pattern: "Imperativo negativo com 不要 (búyào)",
              explanationPt:
                "不要 antes de um verbo expressa uma ordem ou aviso para não fazer algo: 不要说话 (não fale), 不要开门 (não abra a porta).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s12",
          ["晚上", "十点", "，", "小黑", "不", "睡", "了", "。"],
          "Wǎnshang shí diǎn, Xiǎohēi bú shuì le.",
          "Às dez da noite, Xiaohei parou de dormir.",
          "Noite dez-horas, Xiaohei não dorme mais."
        ),
        makeSentence(
          "q1-s13",
          ["小黑", "走", "到", "门", "前面", "，", "看着", "门", "。"],
          "Xiǎohēi zǒu dào mén qiánmiàn, kànzhe mén.",
          "Xiaohei caminhou até a frente da porta e ficou olhando para ela.",
          "Xiaohei andou até porta frente, olhando porta."
        ),
        makeSentence(
          "q1-s14",
          ["小黑", "不", "吃", "，", "也", "不", "睡", "，", "看着", "门", "。"],
          "Xiǎohēi bù chī, yě bú shuì, kànzhe mén.",
          "Xiaohei não comia nem dormia — apenas encarava a porta.",
          "Xiaohei não come, também não dorme, olhando porta."
        ),
        makeSentence(
          "q1-s15",
          ["安娜", "问", "：", "“", "怎么了", "？", "”"],
          "Ānnà wèn: 'Zěnme le?'",
          "Anna perguntou: 'O que houve?'",
          "Anna perguntou: 'O que aconteceu?'"
        ),
        makeSentence(
          "q1-s16",
          ["大卫", "说", "：", "“", "听", "。", "”"],
          "Dàwèi shuō: 'Tīng.'",
          "David disse: 'Escute.'",
          "David disse: 'Ouça.'"
        ),
        makeSentence(
          "q1-s17",
          ["他们", "听见", "外面", "有", "声音", "。"],
          "Tāmen tīngjiàn wàimiàn yǒu shēngyīn.",
          "Eles ouviram um som vindo lá de fora.",
          "Eles ouviram lado-de-fora há som.",
          [
            {
              pattern: "Verbo de resultado 听见 (tīngjiàn)",
              explanationPt:
                "听 significa 'escutar' (a ação), enquanto 听见 significa 'ouvir' (o resultado de captar um som).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s18",
          ["外面", "的", "声音", "很", "大", "。"],
          "Wàimiàn de shēngyīn hěn dà.",
          "O barulho lá fora estava muito alto.",
          "Lado-de-fora de som muito grande."
        ),
        makeSentence(
          "q1-s19",
          ["是", "机器人", "来", "了", "。"],
          "Shì jīqìrén lái le.",
          "Era um robô que tinha chegado.",
          "É robô veio [aspecto]."
        ),
        makeSentence(
          "q1-s20",
          ["机器人", "在", "外面", "找", "人", "。"],
          "Jīqìrén zài wàimiàn zhǎo rén.",
          "O robô estava procurando pessoas lá fora.",
          "Robô em lado-de-fora procurando pessoas."
        ),
        makeSentence(
          "q1-s21",
          ["大卫", "说", "：", "“", "快", "，", "到", "桌子", "后面", "去", "！", "”"],
          "Dàwèi shuō: 'Kuài, dào zhuōzi hòumiàn qù!'",
          "David disse: 'Rápido, vão para trás da mesa!'",
          "David disse: 'Rápido, até mesa atrás ir!'"
        ),
        makeSentence(
          "q1-s22",
          ["安娜", "和", "米娅", "坐在", "桌子", "后面", "。"],
          "Ānnà hé Mǐyà zuò zài zhuōzi hòumiàn.",
          "Anna e Mia se sentaram atrás da mesa.",
          "Anna e Mia sentaram-se em mesa atrás."
        ),
        makeSentence(
          "q1-s23",
          ["米娅", "的", "手", "很", "冷", "。"],
          "Mǐyà de shǒu hěn lěng.",
          "As mãos de Mia estavam muito geladas.",
          "Mia de mão muito fria."
        ),
        makeSentence(
          "q1-s24",
          ["大卫", "对", "她们", "说", "：", "“", "不要", "说话", "，", "不要", "开门", "。", "”"],
          "Dàwèi duì tāmen shuō: 'Búyào shuōhuà, búyào kāimén.'",
          "David disse a elas: 'Não falem, não abram a porta.'",
          "David para elas disse: 'Não falem, não abram-porta.'"
        ),
        makeSentence(
          "q1-s25",
          ["他们", "都", "听着", "外面", "的", "声音", "。"],
          "Tāmen dōu tīngzhe wàimiàn de shēngyīn.",
          "Todos eles ficaram escutando o som lá fora.",
          "Eles todos escutando lado-de-fora de som."
        ),
        makeSentence(
          "q1-s26",
          ["很", "快", "，", "外面", "的", "声音", "没有", "了", "。"],
          "Hěn kuài, wàimiàn de shēngyīn méiyǒu le.",
          "Logo, o som lá fora sumiu.",
          "Muito rápido, lado-de-fora de som não-há mais."
        ),
        makeSentence(
          "q1-s27",
          ["门外", "什么", "声音", "也", "没有", "。"],
          "Ménwài shénme shēngyīn yě méiyǒu.",
          "Do lado de fora da porta, não havia som algum.",
          "Porta-fora qual som também não-há.",
          [
            {
              pattern: "什么 + Substantivo + 也 + 没有 (nenhum...)",
              explanationPt:
                "Usar 什么 antes de um substantivo junto com 也没有 expressa negação total: 什么声音也没有 (não há som algum).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s28",
          ["安娜", "看着", "大卫", "，", "没有", "说话", "。"],
          "Ānnà kànzhe Dàwèi, méiyǒu shuōhuà.",
          "Anna olhou para David, sem dizer nada.",
          "Anna olhando David, não falou."
        ),
        makeSentence(
          "q1-s29",
          ["一", "分钟", "以后", "，", "他们", "听见", "有人", "敲", "门", "。"],
          "Yì fēnzhōng yǐhòu, tāmen tīngjiàn yǒurén qiāo mén.",
          "Um minuto depois, eles ouviram alguém bater na porta.",
          "Um minuto depois, eles ouviram alguém bater porta."
        ),
        makeSentence(
          "q1-s30",
          ["他们", "听见", "门外", "有人", "叫", "大卫", "。"],
          "Tāmen tīngjiàn ménwài yǒurén jiào Dàwèi.",
          "Eles ouviram alguém do lado de fora chamar David.",
          "Eles ouviram porta-fora alguém chamar David."
        ),
        makeSentence(
          "q1-s31",
          ["“", "大卫", "，", "开门", "！", "是", "我", "，", "我", "是", "你", "的", "朋友", "。", "”"],
          "'Dàwèi, kāimén! Shì wǒ, wǒ shì nǐ de péngyou.'",
          "'David, abra a porta! Sou eu, sou seu amigo.'",
          "'David, abra-porta! É eu, eu sou você de amigo.'"
        ),
        makeSentence(
          "q1-s32",
          ["米娅", "听见", "了", "，", "看着", "爸爸", "。"],
          "Mǐyà tīngjiàn le, kànzhe bàba.",
          "Mia ouviu aquilo e olhou para o pai.",
          "Mia ouviu [aspecto], olhando papai."
        ),
        makeSentence(
          "q1-s33",
          ["她", "问", "：", "“", "爸爸", "，", "是", "朋友", "来", "找", "我们", "吗", "？", "”"],
          "Tā wèn: 'Bàba, shì péngyou lái zhǎo wǒmen ma?'",
          "Ela perguntou: 'Papai, é um amigo vindo nos procurar?'",
          "Ela perguntou: 'Papai, é amigo vir procurar nós [pergunta]?'"
        ),
        makeSentence(
          "q1-s34",
          ["小黑", "看着", "门", "，", "一直", "叫", "。"],
          "Xiǎohēi kànzhe mén, yìzhí jiào.",
          "Xiaohei encarou a porta e latiu sem parar.",
          "Xiaohei olhando porta, continuamente latiu."
        ),
        makeSentence(
          "q1-s35",
          ["他们", "又", "听见", "门外", "说", "：", "“", "开门", "，", "我", "在", "找", "你", "。", "”"],
          "Tāmen yòu tīngjiàn ménwài shuō: 'Kāimén, wǒ zài zhǎo nǐ.'",
          "Eles ouviram de novo a voz lá fora dizer: 'Abra a porta, estou te procurando.'",
          "Eles de-novo ouviram porta-fora dizer: 'Abra-porta, eu estou procurando você.'"
        ),
        makeSentence(
          "q1-s36",
          ["大卫", "在", "门外", "看见", "两", "只", "红", "眼睛", "。"],
          "Dàwèi zài ménwài kànjiàn liǎng zhī hóng yǎnjing.",
          "Lá fora da porta, David viu dois olhos vermelhos.",
          "David em porta-fora viu dois [cl.] vermelhos olhos.",
          [
            {
              pattern: "Regra do dois: 两 (liǎng) antes de classificador",
              explanationPt:
                "Antes de classificadores como 只 ou 个, usa-se sempre 两 (liǎng), nunca 二: 两只红眼睛 (dois olhos vermelhos).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s37",
          ["大卫", "说", "：", "“", "他", "不是", "朋友", "，", "他", "在", "找", "我们", "。", "”"],
          "Dàwèi shuō: 'Tā búshì péngyou, tā zài zhǎo wǒmen.'",
          "David disse: 'Ele não é nosso amigo, ele está nos caçando.'",
          "David disse: 'Ele não-é amigo, ele está procurando nós.'"
        ),
        makeSentence(
          "q1-s38",
          ["“", "不要", "说话", "，", "不要", "开门", "，", "他", "是", "机器人", "。", "”"],
          "'Búyào shuōhuà, búyào kāimén, tā shì jīqìrén.'",
          "'Não falem, não abram a porta, ele é um robô.'",
          "'Não falem, não abram-porta, ele é robô.'"
        ),
      ],
    },
  ],
};

