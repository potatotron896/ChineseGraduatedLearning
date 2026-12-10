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
    "Em 2029, atrás de uma porta de ferro que só abre por dentro, uma família enfrenta a armadilha psicológica de um robô infiltrador.",
  synopsisPt:
    "No futuro sombrio de 2029, David, Anna, a pequena Mia e o cãozinho Xiaohei vivem escondidos atrás de uma pesada porta de ferro que os robôs não conseguem arrombar por fora. Como não pode entrar à força, o robô caçador usa sua arma mais cruel: bate à porta à noite imitando a voz desesperada de um amigo pedindo socorro. Quando Anna quase abre a porta, apenas o latido de Xiaohei revela a verdade.",
  category: "Mistério & Suspense",
  targetHsk: 1,
  targetRule: {
    descriptionPt: "Padrão Foco Total HSK 1: ≥ 90% vocabulário HSK 1 · ≤ 10% HSK 2–3",
    minBasePercentage: 90,
    maxAbovePercentage: 10,
  },
  estimatedMinutes: 16,
  tags: ["Exterminador do Futuro", "Thriller", "Terror Psicológico", "HSK 1", "4 Capítulos"],
  chapters: [
    // =========================================================================
    // CAPÍTULO 1 — 第一章：不要开门 (Não Abra a Porta)
    // Meta HSK 1: 30-40 frases, 300-450 hanzi, max 18 hanzi/frase, >= 90% HSK 1
    // Alvo (>=5): 机器人, 声音, 听见, 找, 门
    // =========================================================================
    {
      id: "ch-1",
      chapterNumber: 1,
      titleZh: "第一章：不要开门",
      titlePinyin: "Dì yī zhāng: Búyào kāimén",
      titlePt: "Capítulo 1: Não Abra a Porta",
      summaryPt:
        "Protegidos por uma porta de ferro que só pode ser aberta por dentro, David, Anna e Mia ouvem a voz desesperada de um amigo implorando para entrar. Quando Anna se aproxima para abrir, o cãozinho Xiaohei — que só late para máquinas — começa a latir sem parar.",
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
          ["二零二九年", "的", "晚上", "，", "外面", "很", "黑", "，", "也", "很", "冷", "。"],
          "Èr líng èr jiǔ nián de wǎnshang, wàimiàn hěn hēi, yě hěn lěng.",
          "Nas noites de 2029, lá fora era muito escuro e muito frio.",
          "2029 ano de noite, lado-de-fora muito escuro, também muito frio.",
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
          "À noite, David e sua família estavam no abrigo.",
          "Noite, David e família estão casa-dentro."
        ),
        makeSentence(
          "q1-s3",
          ["家里", "有", "三", "个", "人", "：", "大卫", "、", "安娜", "和", "女儿", "米娅", "。"],
          "Jiā lǐ yǒu sān ge rén: Dàwèi, Ānnà hé nǚ'ér Mǐyà.",
          "Havia três pessoas lá dentro: David, Anna e a filha Mia.",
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
          ["他们", "家", "有", "一", "个", "很", "大", "的", "铁门", "。"],
          "Tāmen jiā yǒu yí ge hěn dà de tiěmén.",
          "O abrigo deles tinha uma grande porta de ferro.",
          "Eles casa há um [cl.] muito grande de porta-de-ferro."
        ),
        makeSentence(
          "q1-s6",
          ["外面", "开", "不了", "门", "，", "里面", "才", "能", "开", "。"],
          "Wàimiàn kāi buliǎo mén, lǐmiàn cái néng kāi.",
          "Por fora não dá para abrir a porta — só por dentro se consegue abrir.",
          "Lado-de-fora abrir não-consegue porta, lado-de-dentro só-então pode abrir.",
          [
            {
              pattern: "Complemento potencial 开不了 (kāi buliǎo) + 才 (cái)",
              explanationPt:
                "Verbo + 不了 indica incapacidade física ('não conseguir abrir'); 才能 indica condição exclusiva ('só então consegue').",
              hskLevel: 2,
            },
          ]
        ),
        makeSentence(
          "q1-s7",
          ["现在", "，", "机器人", "每天", "晚上", "都", "在", "找", "人", "。"],
          "Xiànzài, jīqìrén měitiān wǎnshang dōu zài zhǎo rén.",
          "Agora, todas as noites os robôs estavam procurando pessoas.",
          "Agora, robôs todo-dia noite todos estão procurando pessoas.",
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
          "q1-s8",
          ["机器人", "在", "门外", "开", "不了", "门", "。"],
          "Jīqìrén zài ménwài kāi buliǎo mén.",
          "Do lado de fora, o robô não conseguia abrir a porta.",
          "Robô em porta-fora abrir não-consegue porta."
        ),
        makeSentence(
          "q1-s9",
          ["小黑", "看见", "人", "不", "叫", "，", "看见", "机器人", "就", "会", "叫", "。"],
          "Xiǎohēi kànjiàn rén bú jiào, kànjiàn jīqìrén jiù huì jiào.",
          "Xiaohei não latia para humanos, mas quando sentia um robô, latia na hora.",
          "Xiaohei ver pessoa não late, ver robô logo vai latir.",
          [
            {
              pattern: "Condição e reação imediata com 就 (jiù)",
              explanationPt:
                "就 (jiù) liga uma condição à sua consequência imediata: 看见机器人就会叫 (assim que vê um robô, já late).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s10",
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
          "q1-s11",
          ["桌子上", "有", "一", "杯", "水", "，", "米娅", "看着", "水", "，", "没有", "喝", "。"],
          "Zhuōzi shàng yǒu yì bēi shuǐ, Mǐyà kànzhe shuǐ, méiyǒu hē.",
          "Havia um copo de água sobre a mesa; Mia olhava para a água, sem beber.",
          "Mesa-em-cima há um copo água, Mia olhando água, não bebeu."
        ),
        makeSentence(
          "q1-s12",
          ["大卫", "对", "家人", "说", "：", "“", "不要", "说话", "，", "不要", "开门", "。", "”"],
          "Dàwèi duì jiārén shuō: 'Búyào shuōhuà, búyào kāimén.'",
          "David disse à família: 'Não falem, não abram a porta.'",
          "David para família disse: 'Não falem, não abram-porta.'",
          [
            {
              pattern: "Imperativo negativo com 不要 (búyào)",
              explanationPt:
                "不要 antes de um verbo expressa uma ordem ou aviso: 不要说话 (não falem), 不要开门 (não abram a porta).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s13",
          ["晚上", "十点", "，", "他们", "听见", "门外", "有", "声音", "。"],
          "Wǎnshang shí diǎn, tāmen tīngjiàn ménwài yǒu shēngyīn.",
          "Às dez da noite, eles ouviram um som do lado de fora da porta.",
          "Noite dez-horas, eles ouviram porta-fora há som.",
          [
            {
              pattern: "Verbo de resultado 听见 (tīngjiàn)",
              explanationPt:
                "听 significa 'escutar' (a ação), enquanto 听见 significa 'ouvir' (captar o som efetivamente).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s14",
          ["有人", "在", "外面", "敲", "门", "，", "声音", "很", "大", "。"],
          "Yǒurén zài wàimiàn qiāo mén, shēngyīn hěn dà.",
          "Alguém estava batendo na porta lá fora, com muito barulho.",
          "Alguém em lado-de-fora bate porta, som muito grande."
        ),
        makeSentence(
          "q1-s15",
          ["安娜", "问", "：", "“", "外面", "是", "谁", "？", "找", "谁", "啊", "？", "”"],
          "Ānnà wèn: 'Wàimiàn shì shéi? Zhǎo shéi a?'",
          "Anna perguntou: 'Quem está aí fora? Quem procura?'",
          "Anna perguntou: 'Lado-de-fora é quem? Procura quem [partícula]?'"
        ),
        makeSentence(
          "q1-s16",
          ["他们", "听见", "门外", "有人", "叫", "大卫", "。"],
          "Tāmen tīngjiàn ménwài yǒurén jiào Dàwèi.",
          "Eles ouviram alguém do lado de fora chamar por David.",
          "Eles ouviram porta-fora alguém chamar David."
        ),
        makeSentence(
          "q1-s17",
          ["“", "大卫", "！", "快", "开门", "！", "外面", "有", "机器人", "！", "”"],
          "'Dàwèi! Kuài kāimén! Wàimiàn yǒu jīqìrén!'",
          "'David! Abre rápido! Tem um robô lá fora!'",
          "'David! Rápido abra-porta! Lado-de-fora há robô!'"
        ),
        makeSentence(
          "q1-s18",
          ["“", "它", "在", "找", "我", "！", "我", "是", "你", "的", "朋友", "，", "帮", "帮", "我", "！", "”"],
          "'Tā zài zhǎo wǒ! Wǒ shì nǐ de péngyou, bāngbang wǒ!'",
          "'Ele está me caçando! Sou seu amigo, me ajuda!'",
          "'Ele está procurando eu! Eu sou você de amigo, ajude-ajude eu!'"
        ),
        makeSentence(
          "q1-s19",
          ["安娜", "听见", "那个", "声音", "，", "看着", "大卫", "。"],
          "Ānnà tīngjiàn nàge shēngyīn, kànzhe Dàwèi.",
          "Anna ouviu aquela voz e olhou para David.",
          "Anna ouviu aquele som/voz, olhando David."
        ),
        makeSentence(
          "q1-s20",
          ["她", "说", "：", "“", "是", "我们", "的", "朋友", "，", "他", "在", "门外", "！", "”"],
          "Tā shuō: 'Shì wǒmen de péngyou, tā zài ménwài!'",
          "Ela disse: 'É o nosso amigo, ele está atrás da porta!'",
          "Ela disse: 'É nós de amigo, ele está porta-fora!'"
        ),
        makeSentence(
          "q1-s21",
          ["安娜", "走", "到", "门口", "，", "想", "开门", "。"],
          "Ānnà zǒu dào ménkǒu, xiǎng kāimén.",
          "Anna caminhou até a porta, querendo abrir.",
          "Anna andou até entrada-da-porta, quer abrir-porta."
        ),
        makeSentence(
          "q1-s22",
          ["米娅", "坐在", "桌子", "旁边", "，", "手", "很", "冷", "。"],
          "Mǐyà zuò zài zhuōzi pángbiān, shǒu hěn lěng.",
          "Mia ficou sentada ao lado da mesa, com as mãos geladas.",
          "Mia sentada em mesa ao-lado, mão muito fria."
        ),
        makeSentence(
          "q1-s23",
          ["米娅", "看着", "爸爸", "，", "问", "：", "“", "爸爸", "，", "我们", "能", "开门", "吗", "？", "”"],
          "Mǐyà kànzhe bàba, wèn: 'Bàba, wǒmen néng kāimén ma?'",
          "Mia olhou para o pai e perguntou: 'Papai, a gente pode abrir a porta?'",
          "Mia olhando papai, perguntou: 'Papai, nós podemos abrir-porta [pergunta]?'"
        ),
        makeSentence(
          "q1-s24",
          ["小黑", "不", "睡", "了", "，", "走", "到", "门口", "。"],
          "Xiǎohēi bú shuì le, zǒu dào ménkǒu.",
          "Xiaohei parou de dormir e caminhou até a porta.",
          "Xiaohei não dorme mais, andou até entrada-da-porta."
        ),
        makeSentence(
          "q1-s25",
          ["小黑", "看着", "门", "，", "一直", "叫", "。"],
          "Xiǎohēi kànzhe mén, yìzhí jiào.",
          "Xiaohei encarou a porta e latiu sem parar.",
          "Xiaohei olhando porta, continuamente latiu."
        ),
        makeSentence(
          "q1-s26",
          ["安娜", "看着", "小黑", "，", "没有", "开门", "。"],
          "Ānnà kànzhe Xiǎohēi, méiyǒu kāimén.",
          "Anna olhou para Xiaohei e não abriu a porta.",
          "Anna olhando Xiaohei, não abriu-porta."
        ),
        makeSentence(
          "q1-s27",
          ["门外", "什么", "声音", "也", "没有", "了", "。"],
          "Ménwài shénme shēngyīn yě méiyǒu le.",
          "Do lado de fora, não havia mais som algum.",
          "Porta-fora qual som também não-há mais.",
          [
            {
              pattern: "什么 + Substantivo + 也 + 没有 (nenhum...)",
              explanationPt:
                "Usar 什么 antes de um substantivo junto com 也没有 expressa negação total: 什么声音也没有了 (não restou som algum).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q1-s28",
          ["安娜", "看着", "大卫", "，", "没有", "说话", "。"],
          "Ānnà kànzhe Dàwèi, méiyǒu shuōhuà.",
          "Anna olhou para David, sem dizer uma palavra.",
          "Anna olhando David, não falou."
        ),
        makeSentence(
          "q1-s29",
          ["一", "分钟", "以后", "，", "他们", "又", "听见", "门外", "有人", "说话", "。"],
          "Yì fēnzhōng yǐhòu, tāmen yòu tīngjiàn ménwài yǒurén shuōhuà.",
          "Um minuto depois, eles ouviram de novo alguém falando lá fora.",
          "Um minuto depois, eles de-novo ouviram porta-fora há-pessoa falar."
        ),
        makeSentence(
          "q1-s30",
          ["“", "大卫", "，", "快", "开门", "。", "外面", "有", "机器人", "。", "”"],
          "'Dàwèi, kuài kāimén. Wàimiàn yǒu jīqìrén.'",
          "'David, abre rápido. Tem um robô lá fora.'",
          "'David, rápido abra-porta. Lado-de-fora há robô.'"
        ),
        makeSentence(
          "q1-s31",
          ["他们", "听见", "那个", "声音", "，", "觉得", "很", "冷", "，", "不", "像", "人", "。"],
          "Tāmen tīngjiàn nàge shēngyīn, juéde hěn lěng, bú xiàng rén.",
          "Eles ouviram aquela voz e acharam muito fria, não parecia humana.",
          "Eles ouviram aquele som/voz, acharam muito frio, não parece pessoa."
        ),
        makeSentence(
          "q1-s32",
          ["大卫", "看见", "门外", "有", "两", "只", "红", "眼睛", "。"],
          "Dàwèi kànjiàn ménwài yǒu liǎng zhī hóng yǎnjing.",
          "David viu que havia dois olhos vermelhos do lado de fora da porta.",
          "David viu porta-fora há dois [cl.] vermelhos olhos.",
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
          "q1-s33",
          ["他", "说", "：", "“", "不要", "说话", "，", "不要", "开门", "！", "”"],
          "Tā shuō: 'Búyào shuōhuà, búyào kāimén!'",
          "Ele disse: 'Não falem, não abram a porta!'",
          "Ele disse: 'Não falem, não abram-porta!'"
        ),
        makeSentence(
          "q1-s34",
          ["“", "外面", "没有", "别的", "机器人", "。", "”"],
          "'Wàimiàn méiyǒu biéde jīqìrén.'",
          "'Não existe nenhum outro robô lá fora.'",
          "'Lado-de-fora não-há outro robô.'"
        ),
        makeSentence(
          "q1-s35",
          ["“", "他", "不是", "朋友", "，", "他", "在", "找", "我们", "。", "”"],
          "'Tā búshì péngyou, tā zài zhǎo wǒmen.'",
          "'Ele não é nosso amigo — ele está caçando a gente.'",
          "'Ele não-é amigo, ele está procurando nós.'"
        ),
        makeSentence(
          "q1-s36",
          ["“", "他", "就是", "机器人", "，", "他", "想", "叫", "我们", "开门", "。", "”"],
          "'Tā jiùshì jīqìrén, tā xiǎng jiào wǒmen kāimén.'",
          "'Ele É o robô — e quer nos fazer abrir a porta.'",
          "'Ele exatamente-é robô, ele quer fazer nós abrir-porta.'"
        ),
        makeSentence(
          "q1-s37",
          ["他们", "坐在", "家里", "，", "听着", "门外", "的", "声音", "。"],
          "Tāmen zuò zài jiā lǐ, tīngzhe ménwài de shēngyīn.",
          "Eles ficaram sentados em casa, escutando o som lá fora.",
          "Eles sentados em casa-dentro, escutando porta-fora de som."
        ),
        makeSentence(
          "q1-s38",
          ["门外", "的", "机器人", "没有", "走", "，", "还", "在", "找", "他们", "。"],
          "Ménwài de jīqìrén méiyǒu zǒu, hái zài zhǎo tāmen.",
          "O robô atrás da porta não foi embora — ainda estava procurando por eles.",
          "Porta-fora de robô não foi-embora, ainda está procurando eles."
        ),
      ],
    },

    // =========================================================================
    // CAPÍTULO 2 — 第二章：没有水了 (Sem Água)
    // Meta HSK 1: 30-40 frases, 300-450 hanzi, max 18 hanzi/frase, >= 90% HSK 1
    // Alvo (>=5): 水, 喝, 冷, 爸爸, 后面
    // Revisão (>=2): 机器人, 声音, 听见, 找, 门
    // =========================================================================
    {
      id: "ch-2",
      chapterNumber: 2,
      titleZh: "第二章：没有水了",
      titlePinyin: "Dì èr zhāng: Méiyǒu shuǐ le",
      titlePt: "Capítulo 2: Sem Água",
      summaryPt:
        "Dois dias depois, a água acaba e Mia está com frio. O robô não foi embora — e agora imita a própria voz de David para enganar a menina. Quando tudo parece perdido, um barulho enorme ecoa do lado de fora.",
      estimatedMinutes: 4,
      audioUrl: "/audio/stories/quem-esta-la-fora/ch-2.mp3",
      audioDurationMs: 0,
      voiceName: "zh-CN-XiaoxiaoNeural",
      hskDistribution: [],
      targetWords: ["水", "喝", "冷", "爸爸", "后面"],
      reviewWords: ["机器人", "声音", "听见", "找", "门"],
      keyVocabulary: [
        { hanzi: "水", pinyin: "shuǐ", meaningPt: "água", hskLevel: 1 },
        { hanzi: "喝", pinyin: "hē", meaningPt: "beber", hskLevel: 1 },
        { hanzi: "冷", pinyin: "lěng", meaningPt: "frio", hskLevel: 1 },
        { hanzi: "爸爸", pinyin: "bàba", meaningPt: "papai", hskLevel: 1 },
        { hanzi: "后面", pinyin: "hòumiàn", meaningPt: "atrás / fundos", hskLevel: 1 },
      ],
      sentences: [
        makeSentence(
          "q2-s1",
          ["两天", "以后", "，", "家里", "很", "冷", "。"],
          "Liǎng tiān yǐhòu, jiā lǐ hěn lěng.",
          "Dois dias depois, fazia muito frio dentro do abrigo.",
          "Dois dias depois, casa-dentro muito frio."
        ),
        makeSentence(
          "q2-s2",
          ["他们", "两天", "没有", "出门", "了", "。"],
          "Tāmen liǎng tiān méiyǒu chūmén le.",
          "Fazia dois dias que eles não saíam de casa.",
          "Eles dois dias não saíram-porta [mudança]."
        ),
        makeSentence(
          "q2-s3",
          ["桌子上", "的", "杯子", "里", "没有", "水", "了", "。"],
          "Zhuōzi shàng de bēizi lǐ méiyǒu shuǐ le.",
          "Não havia mais água no copo sobre a mesa.",
          "Mesa-em-cima de copo dentro não-há água mais."
        ),
        makeSentence(
          "q2-s4",
          ["米娅", "坐在", "桌子", "旁边", "，", "很", "想", "喝", "水", "。"],
          "Mǐyà zuò zài zhuōzi pángbiān, hěn xiǎng hē shuǐ.",
          "Mia estava sentada ao lado da mesa, com muita vontade de beber água.",
          "Mia sentada em mesa ao-lado, muito quer beber água."
        ),
        makeSentence(
          "q2-s5",
          ["她", "问", "：", "“", "爸爸", "，", "还", "有", "水", "吗", "？", "”"],
          "Tā wèn: 'Bàba, hái yǒu shuǐ ma?'",
          "Ela perguntou: 'Papai, ainda tem água?'",
          "Ela perguntou: 'Papai, ainda há água [pergunta]?'"
        ),
        makeSentence(
          "q2-s6",
          ["大卫", "看着", "杯子", "，", "说", "：", "“", "没有", "水", "了", "。", "”"],
          "Dàwèi kànzhe bēizi, shuō: 'Méiyǒu shuǐ le.'",
          "David olhou para o copo e disse: 'Acabou a água.'",
          "David olhando copo, disse: 'Não-há água mais.'"
        ),
        makeSentence(
          "q2-s7",
          ["安娜", "拿", "出", "最后", "一", "点", "水", "，", "给", "了", "米娅", "喝", "。"],
          "Ānnà ná chū zuìhòu yìdiǎn shuǐ, gěi le Mǐyà hē.",
          "Anna pegou o último gole de água e deu para Mia beber.",
          "Anna pegou-para-fora último um pouco água, deu [aspecto] Mia beber."
        ),
        makeSentence(
          "q2-s8",
          ["米娅", "喝", "了", "水", "，", "手", "还是", "很", "冷", "。"],
          "Mǐyà hē le shuǐ, shǒu háishi hěn lěng.",
          "Mia bebeu a água, mas suas mãos continuavam muito geladas.",
          "Mia bebeu água, mão ainda muito fria."
        ),
        makeSentence(
          "q2-s9",
          ["她", "看着", "爸爸", "，", "没有", "说话", "。"],
          "Tā kànzhe bàba, méiyǒu shuōhuà.",
          "Ela olhou para o pai, sem dizer nada.",
          "Ela olhando papai, não falou."
        ),
        makeSentence(
          "q2-s10",
          ["门外", "的", "机器人", "没有", "走", "。"],
          "Ménwài de jīqìrén méiyǒu zǒu.",
          "O robô do lado de fora não tinha ido embora.",
          "Porta-fora de robô não foi-embora."
        ),
        makeSentence(
          "q2-s11",
          ["机器人", "不", "吃", "东西", "，", "不", "喝", "水", "，", "也", "不", "睡觉", "。"],
          "Jīqìrén bù chī dōngxi, bù hē shuǐ, yě bú shuìjiào.",
          "Robôs não comem, não bebem água e não dormem.",
          "Robô não come coisas, não bebe água, também não dorme.",
          [
            {
              pattern: "Negação de hábitos com 不...，不...，也不...",
              explanationPt:
                "Para descrever características ou hábitos que nunca acontecem, usa-se 不 (nunca 没有): 不吃，不喝，也不睡.",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q2-s12",
          ["它", "每天", "都", "在", "门外", "等", "他们", "。"],
          "Tā měitiān dōu zài ménwài děng tāmen.",
          "Todos os dias ele ficava esperando por eles atrás da porta.",
          "Ele todo-dia todos em porta-fora espera eles."
        ),
        makeSentence(
          "q2-s13",
          ["晚上", "，", "外面", "更", "冷", "了", "。"],
          "Wǎnshang, wàimiàn gèng lěng le.",
          "À noite, ficou ainda mais frio lá fora.",
          "Noite, lado-de-fora mais frio [mudança]."
        ),
        makeSentence(
          "q2-s14",
          ["他们", "又", "听见", "门外", "有", "声音", "。"],
          "Tāmen yòu tīngjiàn ménwài yǒu shēngyīn.",
          "Eles ouviram de novo um som vindo de fora da porta.",
          "Eles de-novo ouviram porta-fora há som."
        ),
        makeSentence(
          "q2-s15",
          ["这次", "，", "门外", "的", "声音", "是", "大卫", "的", "声音", "！"],
          "Zhè cì, ménwài de shēngyīn shì Dàwèi de shēngyīn!",
          "Desta vez, a voz lá fora era a própria voz de David!",
          "Esta vez, porta-fora de voz é David de voz!"
        ),
        makeSentence(
          "q2-s16",
          ["“", "米娅", "，", "是", "爸爸", "。", "快", "开门", "！", "”"],
          "'Mǐyà, shì bàba. Kuài kāimén!'",
          "'Mia, é o papai. Abre rápido!'",
          "'Mia, é papai. Rápido abra-porta!'"
        ),
        makeSentence(
          "q2-s17",
          ["“", "外面", "很", "冷", "，", "爸爸", "想", "喝", "水", "。", "”"],
          "'Wàimiàn hěn lěng, bàba xiǎng hē shuǐ.'",
          "'Está muito frio lá fora, o papai quer beber água.'",
          "'Lado-de-fora muito frio, papai quer beber água.'"
        ),
        makeSentence(
          "q2-s18",
          ["米娅", "听见", "了", "，", "看着", "门", "，", "又", "看着", "爸爸", "。"],
          "Mǐyà tīngjiàn le, kànzhe mén, yòu kànzhe bàba.",
          "Mia ouviu aquilo, olhou para a porta e depois olhou para o pai.",
          "Mia ouviu, olhando porta, de-novo olhando papai."
        ),
        makeSentence(
          "q2-s19",
          ["大卫", "就", "坐在", "她", "后面", "，", "没有", "说话", "。"],
          "Dàwèi jiù zuò zài tā hòumiàn, méiyǒu shuōhuà.",
          "David estava sentado bem atrás dela, sem dizer nada.",
          "David exatamente sentado em ela atrás, não falou."
        ),
        makeSentence(
          "q2-s20",
          ["大卫", "的", "手", "也", "很", "冷", "。"],
          "Dàwèi de shǒu yě hěn lěng.",
          "As mãos de David também estavam geladas.",
          "David de mão também muito fria."
        ),
        makeSentence(
          "q2-s21",
          ["小黑", "看着", "门", "，", "叫", "了", "。"],
          "Xiǎohēi kànzhe mén, jiào le.",
          "Xiaohei encarou a porta e latiu.",
          "Xiaohei olhando porta, latiu [aspecto]."
        ),
        makeSentence(
          "q2-s22",
          ["安娜", "说", "：", "“", "我们", "不能", "一直", "住", "在", "这里", "。", "”"],
          "Ānnà shuō: 'Wǒmen bù néng yìzhí zhù zài zhèlǐ.'",
          "Anna disse: 'Nós não podemos ficar morando aqui para sempre.'",
          "Anna disse: 'Nós não podemos continuamente morar em aqui.'"
        ),
        makeSentence(
          "q2-s23",
          ["“", "没有", "水", "喝", "，", "孩子", "不行", "了", "。", "”"],
          "'Méiyǒu shuǐ hē, háizi bùxíng le.'",
          "'Sem água para beber, nossa filha não vai aguentar.'",
          "'Não-há água beber, criança não-dá mais.'"
        ),
        makeSentence(
          "q2-s24",
          ["大卫", "看着", "后面", "，", "说", "：", "“", "后面", "有", "一", "个", "小门", "。", "”"],
          "Dàwèi kànzhe hòumiàn, shuō: 'Hòumiàn yǒu yí ge xiǎomén.'",
          "David olhou para o fundo do abrigo e disse: 'Nos fundos há uma porta pequena.'",
          "David olhando atrás, disse: 'Atrás há uma [cl.] pequena-porta.'"
        ),
        makeSentence(
          "q2-s25",
          ["“", "机器人", "在", "前面", "找", "我们", "，", "不", "知道", "后面", "的", "门", "。", "”"],
          "'Jīqìrén zài qiánmiàn zhǎo wǒmen, bù zhīdào hòumiàn de mén.'",
          "'O robô está nos procurando lá na frente; ele não sabe da porta dos fundos.'",
          "'Robô em frente procurando nós, não sabe atrás de porta.'"
        ),
        makeSentence(
          "q2-s26",
          ["安娜", "问", "：", "“", "我们", "去", "哪儿", "找", "水", "？", "”"],
          "Ānnà wèn: 'Wǒmen qù nǎr zhǎo shuǐ?'",
          "Anna perguntou: 'Onde vamos procurar água?'",
          "Anna perguntou: 'Nós ir onde procurar água?'"
        ),
        makeSentence(
          "q2-s27",
          ["大卫", "说", "：", "“", "去", "车站", "，", "那里", "有", "很", "多", "人", "。", "”"],
          "Dàwèi shuō: 'Qù chēzhàn, nàlǐ yǒu hěn duō rén.'",
          "David disse: 'Vamos para a estação, lá há muita gente.'",
          "David disse: 'Ir estação, lá há muito muitas pessoas.'"
        ),
        makeSentence(
          "q2-s28",
          ["“", "明天", "晚上", "，", "我们", "从", "后面", "走", "。", "”"],
          "'Míngtiān wǎnshang, wǒmen cóng hòumiàn zǒu.'",
          "'Amanhã à noite, nós saímos pelos fundos.'",
          "'Amanhã noite, nós de atrás vamos-embora.'"
        ),
        makeSentence(
          "q2-s29",
          ["就在", "这时", "，", "他们", "听见", "门外", "有", "很", "大", "的", "声音", "！"],
          "Jiù zài zhèshí, tāmen tīngjiàn ménwài yǒu hěn dà de shēngyīn!",
          "Bem naquele momento, eles ouviram um barulho enorme do lado de fora!",
          "Bem em este-momento, eles ouviram porta-fora há muito grande de som!"
        ),
        makeSentence(
          "q2-s30",
          ["有人", "在", "外面", "和", "机器人", "打", "起来", "了", "！"],
          "Yǒurén zài wàimiàn hé jīqìrén dǎ qǐlái le!",
          "Alguém lá fora estava lutando contra o robô!",
          "Alguém em lado-de-fora com robô bater começou [aspecto]!"
        ),
        makeSentence(
          "q2-s31",
          ["外面", "的", "声音", "很", "大", "，", "桌子", "都", "动", "了", "。"],
          "Wàimiàn de shēngyīn hěn dà, zhuōzi dōu dòng le.",
          "O barulho lá fora era tão forte que até a mesa tremeu.",
          "Lado-de-fora de som muito grande, mesa até mexeu."
        ),
        makeSentence(
          "q2-s32",
          ["一", "分钟", "以后", "，", "门外", "什么", "声音", "也", "没有", "了", "。"],
          "Yì fēnzhōng yǐhòu, ménwài shénme shēngyīn yě méiyǒu le.",
          "Um minuto depois, não havia mais nenhum som do lado de fora.",
          "Um minuto depois, porta-fora qual som também não-há mais."
        ),
        makeSentence(
          "q2-s33",
          ["小黑", "不", "叫", "了", "。"],
          "Xiǎohēi bú jiào le.",
          "Xiaohei parou de latir.",
          "Xiaohei não late mais."
        ),
        makeSentence(
          "q2-s34",
          ["大卫", "看看", "门外", "，", "外面", "没有", "人", "，", "也", "没有", "机器人", "。"],
          "Dàwèi kànkan ménwài, wàimiàn méiyǒu rén, yě méiyǒu jīqìrén.",
          "David espiou lá fora: não havia ninguém, nem o robô.",
          "David olhou porta-fora, lado-de-fora não-há pessoa, também não-há robô."
        ),
        makeSentence(
          "q2-s35",
          ["大卫", "说", "：", "“", "快", "！", "现在", "从", "后面", "走", "！", "”"],
          "Dàwèi shuō: 'Kuài! Xiànzài cóng hòumiàn zǒu!'",
          "David disse: 'Rápido! Vamos sair pelos fundos agora!'",
          "David disse: 'Rápido! Agora de atrás vamos-embora!'"
        ),
      ],
    },

    // =========================================================================
    // CAPÍTULO 3 — 第三章：后面的小门 (A Porta dos Fundos)
    // Meta HSK 1: 30-40 frases, 300-450 hanzi, max 18 hanzi/frase, >= 90% HSK 1
    // Alvo (>=5): 走, 快, 朋友, 车, 帮
    // Revisão (>=2): 机器人, 门, 后面, 水, 找
    // =========================================================================
    {
      id: "ch-3",
      chapterNumber: 3,
      titleZh: "第三章：后面的小门",
      titlePinyin: "Dì sān zhāng: Hòumiàn de xiǎomén",
      titlePt: "Capítulo 3: A Porta dos Fundos",
      summaryPt:
        "Aproveitando o silêncio após a luta lá fora, a família escapa pela porta dos fundos rumo à estação. Na rua escura, eles encontram seu velho amigo Tom, que diz ter vindo salvá-los e os leva até um carro.",
      estimatedMinutes: 4,
      audioUrl: "/audio/stories/quem-esta-la-fora/ch-3.mp3",
      audioDurationMs: 0,
      voiceName: "zh-CN-XiaoxiaoNeural",
      hskDistribution: [],
      targetWords: ["走", "快", "朋友", "车", "帮"],
      reviewWords: ["机器人", "门", "后面", "水", "找"],
      keyVocabulary: [
        { hanzi: "走", pinyin: "zǒu", meaningPt: "andar / ir embora / fugir", hskLevel: 1 },
        { hanzi: "快", pinyin: "kuài", meaningPt: "rápido", hskLevel: 1 },
        { hanzi: "朋友", pinyin: "péngyou", meaningPt: "amigo", hskLevel: 1 },
        { hanzi: "车", pinyin: "chē", meaningPt: "carro / veículo", hskLevel: 1 },
        { hanzi: "帮", pinyin: "bāng", meaningPt: "ajudar", hskLevel: 1 },
      ],
      sentences: [
        makeSentence(
          "q3-s1",
          ["大卫", "打开", "了", "后面", "的", "小门", "。"],
          "Dàwèi dǎkāi le hòumiàn de xiǎomén.",
          "David abriu a porta pequena dos fundos.",
          "David abriu [aspecto] atrás de pequena-porta."
        ),
        makeSentence(
          "q3-s2",
          ["外面", "很", "黑", "，", "街上", "没有", "灯", "。"],
          "Wàimiàn hěn hēi, jiēshàng méiyǒu dēng.",
          "Lá fora estava muito escuro, e não havia luz na rua.",
          "Lado-de-fora muito escuro, rua-em não-há luz."
        ),
        makeSentence(
          "q3-s3",
          ["大卫", "说", "：", "“", "不要", "说话", "，", "快", "走", "。", "”"],
          "Dàwèi shuō: 'Búyào shuōhuà, kuài zǒu.'",
          "David disse: 'Não falem, andem rápido.'",
          "David disse: 'Não falem, rápido andem.'"
        ),
        makeSentence(
          "q3-s4",
          ["他们", "三", "个", "人", "和", "小黑", "走", "了", "出来", "。"],
          "Tāmen sān ge rén hé Xiǎohēi zǒu le chūlái.",
          "Os três e Xiaohei saíram para a rua.",
          "Eles três [cl.] pessoas e Xiaohei andaram para-fora."
        ),
        makeSentence(
          "q3-s5",
          ["大卫", "关", "了", "后面", "的", "门", "。"],
          "Dàwèi guān le hòumiàn de mén.",
          "David fechou a porta dos fundos.",
          "David fechou atrás de porta."
        ),
        makeSentence(
          "q3-s6",
          ["小黑", "走", "在", "前面", "，", "没有", "叫", "。"],
          "Xiǎohēi zǒu zài qiánmiàn, méiyǒu jiào.",
          "Xiaohei caminhava na frente, sem latir.",
          "Xiaohei anda em frente, não latiu."
        ),
        makeSentence(
          "q3-s7",
          ["街上", "很", "冷", "，", "米娅", "走", "得", "很", "快", "。"],
          "Jiēshàng hěn lěng, Mǐyà zǒu de hěn kuài.",
          "A rua estava muito fria, e Mia andava muito rápido.",
          "Rua-em muito frio, Mia anda [grau] muito rápido.",
          [
            {
              pattern: "Verbo + 得 (de) + Complemento de grau",
              explanationPt:
                "A partícula estrutural 得 (de) liga o verbo ao modo como a ação é feita: 走得很快 (anda muito rápido).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q3-s8",
          ["安娜", "看着", "后面", "，", "没有", "看见", "机器人", "。"],
          "Ānnà kànzhe hòumiàn, méiyǒu kànjiàn jīqìrén.",
          "Anna olhou para trás e não viu nenhum robô.",
          "Anna olhando atrás, não viu robô."
        ),
        makeSentence(
          "q3-s9",
          ["大卫", "说", "：", "“", "快", "，", "车站", "就", "在", "前面", "。", "”"],
          "Dàwèi shuō: 'Kuài, chēzhàn jiù zài qiánmiàn.'",
          "David disse: 'Rápido, a estação fica logo ali na frente.'",
          "David disse: 'Rápido, estação bem está frente.'"
        ),
        makeSentence(
          "q3-s10",
          ["前面", "的", "路", "很", "黑", "，", "突然", "有人", "叫", "大卫", "！"],
          "Qiánmiàn de lù hěn hēi, tūrán yǒurén jiào Dàwèi!",
          "A estrada à frente estava escura, e de repente alguém chamou David!",
          "Frente de estrada muito escura, de-repente alguém chamou David!"
        ),
        makeSentence(
          "q3-s11",
          ["“", "大卫", "！", "安娜", "！", "在", "这里", "！", "”"],
          "'Dàwèi! Ānnà! Zài zhèlǐ!'",
          "'David! Anna! Aqui!'",
          "'David! Anna! Em aqui!'"
        ),
        makeSentence(
          "q3-s12",
          ["大卫", "看见", "一", "个", "男人", "在", "车", "前面", "。"],
          "Dàwèi kànjiàn yí ge nánrén zài chē qiánmiàn.",
          "David viu um homem na frente de um carro.",
          "David viu um [cl.] homem em carro frente."
        ),
        makeSentence(
          "q3-s13",
          ["是", "他们", "的", "老", "朋友", "，", "汤姆", "！"],
          "Shì tāmen de lǎo péngyou, Tāngmǔ!",
          "Era o velho amigo deles, Tom!",
          "É eles de velho amigo, Tom!"
        ),
        makeSentence(
          "q3-s14",
          ["安娜", "很", "高兴", "，", "说", "：", "“", "汤姆", "，", "真", "是", "你", "！", "”"],
          "Ānnà hěn gāoxìng, shuō: 'Tāngmǔ, zhēn shì nǐ!'",
          "Anna ficou muito feliz e disse: 'Tom, é mesmo você!'",
          "Anna muito feliz, disse: 'Tom, realmente é você!'"
        ),
        makeSentence(
          "q3-s15",
          ["大卫", "问", "：", "“", "汤姆", "，", "你", "怎么", "在", "这里", "？", "”"],
          "Dàwèi wèn: 'Tāngmǔ, nǐ zěnme zài zhèlǐ?'",
          "David perguntou: 'Tom, como você está aqui?'",
          "David perguntou: 'Tom, você como está aqui?'"
        ),
        makeSentence(
          "q3-s16",
          ["汤姆", "说", "：", "“", "我们", "是", "朋友", "，", "来", "找", "你们", "，", "帮", "你们", "一起", "走", "。", "”"],
          "Tāngmǔ shuō: 'Wǒmen shì péngyou, lái zhǎo nǐmen, bāng nǐmen yìqǐ zǒu.'",
          "Tom disse: 'Nós somos amigos, vim procurar vocês para ajudá-los a sair juntos.'",
          "Tom disse: 'Nós somos amigos, eu vim procurar vocês, ajudar vocês juntos ir-embora.'"
        ),
        makeSentence(
          "q3-s17",
          ["“", "刚才", "我", "看见", "一", "个", "机器人", "在", "你们", "门外", "。", "”"],
          "'Gāngcái wǒ kànjiàn yí ge jīqìrén zài nǐmen ménwài.'",
          "'Agora há pouco eu vi um robô do lado de fora da porta de vocês.'",
          "'Agora-mesmo eu vi um [cl.] robô em vocês porta-fora.'"
        ),
        makeSentence(
          "q3-s18",
          ["“", "它", "在", "找", "你们", "，", "现在", "快", "回来", "了", "！", "”"],
          "'Tā zài zhǎo nǐmen, xiànzài kuài huílái le!'",
          "'Ele está caçando vocês e já está quase voltando!'",
          "'Ele está procurando vocês, agora rápido voltará!'"
        ),
        makeSentence(
          "q3-s19",
          ["大卫", "看着", "朋友", "，", "问", "：", "“", "你", "有", "车", "？", "”"],
          "Dàwèi kànzhe péngyou, wèn: 'Nǐ yǒu chē?'",
          "David olhou para o amigo e perguntou: 'Você tem um carro?'",
          "David olhando amigo, perguntou: 'Você tem carro?'"
        ),
        makeSentence(
          "q3-s20",
          ["汤姆", "说", "：", "“", "有", "！", "这", "辆", "车", "能", "开", "。", "”"],
          "Tāngmǔ shuō: 'Yǒu! Zhè liàng chē néng kāi.'",
          "Tom disse: 'Tenho! Este carro funciona.'",
          "Tom disse: 'Tenho! Este [cl. veículo] carro pode dirigir.'",
          [
            {
              pattern: "Classificador 辆 (liàng) para veículos",
              explanationPt:
                "Carros e veículos usam sempre o classificador 辆 (liàng): 这辆车 (este carro), 一辆车 (um carro).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q3-s21",
          ["“", "车里", "还", "有", "水", "，", "给", "孩子", "喝", "。", "”"],
          "'Chē lǐ hái yǒu shuǐ, gěi háizi hē.'",
          "'Ainda tem água dentro do carro para a criança beber.'",
          "'Carro-dentro ainda há água, dê criança beber.'"
        ),
        makeSentence(
          "q3-s22",
          ["“", "快", "上车", "，", "我", "来", "帮", "你们", "，", "送", "你们", "去", "车站", "！", "”"],
          "'Kuài shàngchē, wǒ lái bāng nǐmen, sòng nǐmen qù chēzhàn!'",
          "'Entrem rápido no carro, eu ajudo vocês e os levo para a estação!'",
          "'Rápido subam-carro, eu venho ajudar vocês, levar vocês ir estação!'"
        ),
        makeSentence(
          "q3-s23",
          ["米娅", "听见", "有", "水", "，", "看着", "妈妈", "。"],
          "Mǐyà tīngjiàn yǒu shuǐ, kànzhe māma.",
          "Mia ouviu que havia água e olhou para a mãe.",
          "Mia ouviu há água, olhando mamãe."
        ),
        makeSentence(
          "q3-s24",
          ["安娜", "说", "：", "“", "谢谢", "你", "帮", "我们", "！", "你", "真", "是", "我们", "的", "好", "朋友", "。", "”"],
          "Ānnà shuō: 'Xièxie nǐ bāng wǒmen! Nǐ zhēn shì wǒmen de hǎo péngyou.'",
          "Anna disse: 'Obrigada por nos ajudar! Você realmente é um grande amigo nosso.'",
          "Anna disse: 'Obrigada você ajudar nós! Você realmente é nós de bom amigo.'"
        ),
        makeSentence(
          "q3-s25",
          ["大卫", "和", "安娜", "上", "了", "车", "。"],
          "Dàwèi hé Ānnà shàng le chē.",
          "David e Anna entraram no carro.",
          "David e Anna subiram [aspecto] carro."
        ),
        makeSentence(
          "q3-s26",
          ["米娅", "也", "上", "了", "车", "，", "坐在", "妈妈", "后面", "。"],
          "Mǐyà yě shàng le chē, zuò zài māma hòumiàn.",
          "Mia também entrou no carro e sentou-se atrás da mãe.",
          "Mia também subiu carro, sentada em mamãe atrás."
        ),
        makeSentence(
          "q3-s27",
          ["只有", "小黑", "还", "在", "车", "外面", "，", "没有", "上车", "。"],
          "Zhǐyǒu Xiǎohēi hái zài chē wàimiàn, méiyǒu shàngchē.",
          "Apenas Xiaohei ainda estava fora do carro e não entrava.",
          "Somente Xiaohei ainda em carro fora, não entrou-carro."
        ),
        makeSentence(
          "q3-s28",
          ["米娅", "叫", "它", "：", "“", "小黑", "，", "快", "上车", "！", "”"],
          "Mǐyà jiào tā: 'Xiǎohēi, kuài shàngchē!'",
          "Mia o chamou: 'Xiaohei, entra rápido no carro!'",
          "Mia chamou ele: 'Xiaohei, rápido entre-carro!'"
        ),
        makeSentence(
          "q3-s29",
          ["小黑", "看着", "汤姆", "，", "没有", "走", "过来", "。"],
          "Xiǎohēi kànzhe Tāngmǔ, méiyǒu zǒu guòlái.",
          "Xiaohei ficou olhando para Tom, sem se aproximar.",
          "Xiaohei olhando Tom, não andou para-cá."
        ),
        makeSentence(
          "q3-s30",
          ["大卫", "去", "帮", "小黑", "上", "了", "车", "。"],
          "Dàwèi qù bāng Xiǎohēi shàng le chē.",
          "David desceu para ajudar Xiaohei a entrar no carro.",
          "David foi ajudar Xiaohei subir [aspecto] carro."
        ),
        makeSentence(
          "q3-s31",
          ["汤姆", "关", "了", "门", "，", "开车", "走", "了", "。"],
          "Tāngmǔ guān le mén, kāichē zǒu le.",
          "Tom fechou a porta e saiu dirigindo.",
          "Tom fechou porta, dirigiu-carro foi-embora."
        ),
        makeSentence(
          "q3-s32",
          ["车里", "有", "水", "，", "米娅", "喝", "了", "一", "大", "杯", "。"],
          "Chē lǐ yǒu shuǐ, Mǐyà hē le yí dà bēi.",
          "Havia água no carro, e Mia bebeu um copo bem grande.",
          "Carro-dentro há água, Mia bebeu um grande copo."
        ),
        makeSentence(
          "q3-s33",
          ["大卫", "想", "：", "“", "有", "朋友", "帮", "我们", "，", "真", "好", "。", "”"],
          "Dàwèi xiǎng: 'Yǒu péngyou bāng wǒmen, zhēn hǎo.'",
          "David pensou: 'Que bom ter um amigo nos ajudando.'",
          "David pensou: 'Há amigo ajudar nós, realmente bom.'"
        ),
        makeSentence(
          "q3-s34",
          ["但是", "，", "车里", "的", "小黑", "一直", "看着", "前面", "的", "汤姆", "。"],
          "Dànshì, chē lǐ de Xiǎohēi yìzhí kànzhe qiánmiàn de Tāngmǔ.",
          "Porém, dentro do carro, Xiaohei não tirava os olhos de Tom lá na frente.",
          "Mas, carro-dentro de Xiaohei continuamente olhando frente de Tom."
        ),
      ],
    },

    // =========================================================================
    // CAPÍTULO 4 — 第四章：车里的狗 (O Cachorro no Carro)
    // Meta HSK 1: 30-40 frases, 300-450 hanzi, max 18 hanzi/frase, >= 90% HSK 1
    // Alvo (>=5): 叫, 眼睛, 明天, 回来, 以后
    // Revisão (>=2): 机器人, 车, 朋友, 帮, 找
    // =========================================================================
    {
      id: "ch-4",
      chapterNumber: 4,
      titleZh: "第四章：车里的狗",
      titlePinyin: "Dì sì zhāng: Chē lǐ de gǒu",
      titlePt: "Capítulo 4: O Cachorro no Carro",
      summaryPt:
        "Quando a família finalmente se sente segura no carro, Xiaohei começa a latir sem parar para Tom — revelando que ele também é um robô. Mas a verdade sobre quem o enviou do futuro muda tudo antes do confronto final.",
      estimatedMinutes: 4,
      audioUrl: "/audio/stories/quem-esta-la-fora/ch-4.mp3",
      audioDurationMs: 0,
      voiceName: "zh-CN-XiaoxiaoNeural",
      hskDistribution: [],
      targetWords: ["叫", "眼睛", "会", "回来", "以后"],
      reviewWords: ["机器人", "车", "朋友", "帮", "找"],
      keyVocabulary: [
        { hanzi: "叫", pinyin: "jiào", meaningPt: "latir / chamar / mandar", hskLevel: 1 },
        { hanzi: "眼睛", pinyin: "yǎnjing", meaningPt: "olhos", hskLevel: 2 },
        { hanzi: "明天", pinyin: "míngtiān", meaningPt: "amanhã / o futuro", hskLevel: 1 },
        { hanzi: "回来", pinyin: "huílái", meaningPt: "voltar (para cá)", hskLevel: 1 },
        { hanzi: "以后", pinyin: "yǐhòu", meaningPt: "depois / no futuro", hskLevel: 1 },
      ],
      sentences: [
        makeSentence(
          "q4-s1",
          ["车", "开", "得", "很", "快", "，", "外面", "很", "黑", "。"],
          "Chē kāi de hěn kuài, wàimiàn hěn hēi.",
          "O carro corria muito rápido, e lá fora estava muito escuro.",
          "Carro dirige [grau] muito rápido, lado-de-fora muito escuro."
        ),
        makeSentence(
          "q4-s2",
          ["五", "分钟", "以后", "，", "小黑", "突然", "叫", "了", "！"],
          "Wǔ fēnzhōng yǐhòu, Xiǎohēi tūrán jiào le!",
          "Cinco minutos depois, Xiaohei latiu de repente!",
          "Cinco minutos depois, Xiaohei de-repente latiu!"
        ),
        makeSentence(
          "q4-s3",
          ["小黑", "看着", "开车", "的", "汤姆", "，", "一直", "叫", "！"],
          "Xiǎohēi kànzhe kāichē de Tāngmǔ, yìzhí jiào!",
          "Xiaohei encarou Tom ao volante e latiu sem parar!",
          "Xiaohei olhando dirigir-carro de Tom, continuamente latiu!"
        ),
        makeSentence(
          "q4-s4",
          ["车里", "的", "人", "都", "不", "说话", "了", "。"],
          "Chē lǐ de rén dōu bù shuōhuà le.",
          "Todos dentro do carro ficaram em silêncio.",
          "Carro-dentro de pessoas todos não falam mais."
        ),
        makeSentence(
          "q4-s5",
          ["安娜", "看着", "小黑", "，", "手", "很", "冷", "。"],
          "Ānnà kànzhe Xiǎohēi, shǒu hěn lěng.",
          "Anna olhou para Xiaohei, com as mãos geladas.",
          "Anna olhando Xiaohei, mão muito fria."
        ),
        makeSentence(
          "q4-s6",
          ["大卫", "知道", "："],
          "Dàwèi zhīdào:",
          "David sabia:",
          "David sabe:"
        ),
        makeSentence(
          "q4-s7",
          ["小黑", "看见", "朋友", "不", "叫", "，", "看见", "机器人", "才", "会", "叫", "。"],
          "Xiǎohēi kànjiàn péngyou bú jiào, kànjiàn jīqìrén cái huì jiào.",
          "Xiaohei não latia para amigos — só latia quando via um robô.",
          "Xiaohei ver amigo não late, ver robô só-então vai latir."
        ),
        makeSentence(
          "q4-s8",
          ["大卫", "大", "叫", "：", "“", "快", "下车", "！", "他", "不是", "朋友", "！", "”"],
          "Dàwèi dà jiào: 'Kuài xiàchē! Tā búshì péngyou!'",
          "David gritou: 'Saiam rápido do carro! Ele não é nosso amigo!'",
          "David grande gritou: 'Rápido desçam-carro! Ele não-é amigo!'"
        ),
        makeSentence(
          "q4-s9",
          ["“", "汤姆", "是", "机器人", "！", "”"],
          "'Tāngmǔ shì jīqìrén!'",
          "'Tom é um robô!'",
          "'Tom é robô!'"
        ),
        makeSentence(
          "q4-s10",
          ["汤姆", "把", "车", "停下", "了", "。"],
          "Tāngmǔ bǎ chē tíngxià le.",
          "Tom parou o carro.",
          "Tom [objeto] carro parou [aspecto]."
        ),
        makeSentence(
          "q4-s11",
          ["他", "看着", "大卫", "，", "一", "只", "眼睛", "是", "红", "的", "！"],
          "Tā kànzhe Dàwèi, yì zhī yǎnjing shì hóng de!",
          "Ele olhou para David — e um dos seus olhos era vermelho!",
          "Ele olhando David, um [cl.] olho é vermelho [ênfase]!"
        ),
        makeSentence(
          "q4-s12",
          ["安娜", "看着", "那", "只", "红", "眼睛", "，", "想", "开门", "下车", "。"],
          "Ānnà kànzhe nà zhī hóng yǎnjing, xiǎng kāimén xiàchē.",
          "Anna olhou para aquele olho vermelho e tentou abrir a porta para descer.",
          "Anna olhando aquele [cl.] vermelho olho, quer abrir-porta descer-carro."
        ),
        makeSentence(
          "q4-s13",
          ["就在", "这时", "，", "车", "前面", "出现", "两", "只", "红", "眼睛", "！"],
          "Jiù zài zhèshí, chē qiánmiàn chūxiàn liǎng zhī hóng yǎnjing!",
          "Bem naquele instante, dois olhos vermelhos surgiram na frente do carro!",
          "Bem em este-momento, carro frente aparecem dois [cl.] vermelhos olhos!"
        ),
        makeSentence(
          "q4-s14",
          ["门外", "的", "那个", "机器人", "又", "找", "过来", "了", "！"],
          "Ménwài de nàge jīqìrén yòu zhǎo guòlái le!",
          "O robô da porta tinha conseguido encontrá-los de novo!",
          "Porta-fora de aquele robô de-novo procurou até-aqui!"
        ),
        makeSentence(
          "q4-s15",
          ["汤姆", "说", "：", "“", "不要", "下车", "！", "我", "不是", "坏", "机器人", "。", "”"],
          "Tāngmǔ shuō: 'Búyào xiàchē! Wǒ búshì huài jīqìrén.'",
          "Tom disse: 'Não saiam do carro! Eu não sou um robô mau.'",
          "Tom disse: 'Não desçam-carro! Eu não-sou mau robô.'"
        ),
        makeSentence(
          "q4-s16",
          ["“", "我", "是", "来", "帮", "你们", "的", "。", "”"],
          "'Wǒ shì lái bāng nǐmen de.'",
          "'Eu vim para ajudar vocês.'",
          "'Eu sou vir ajudar vocês [ênfase].'",
          [
            {
              pattern: "Estrutura de ênfase 是...的 (shì...de)",
              explanationPt:
                "是...的 enfatiza o propósito ou a origem de uma ação: 我是来帮你们的 (eu vim justamente para ajudar vocês).",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q4-s17",
          ["大卫", "问", "：", "“", "你", "是", "机器人", "，", "怎么", "会", "帮", "人", "？", "”"],
          "Dàwèi wèn: 'Nǐ shì jīqìrén, zěnme huì bāng rén?'",
          "David perguntou: 'Você é um robô, como pode ajudar humanos?'",
          "David perguntou: 'Você é robô, como vai ajudar pessoas?'"
        ),
        makeSentence(
          "q4-s18",
          ["汤姆", "看着", "米娅", "的", "眼睛", "。"],
          "Tāngmǔ kànzhe Mǐyà de yǎnjing.",
          "Tom olhou nos olhos de Mia.",
          "Tom olhando Mia de olhos."
        ),
        makeSentence(
          "q4-s19",
          ["他", "说", "：", "“", "我", "从", "很多", "年", "以后", "回来", "。", "”"],
          "Tā shuō: 'Wǒ cóng hěn duō nián yǐhòu huílái.'",
          "Ele disse: 'Eu voltei de muitos anos no futuro.'",
          "Ele disse: 'Eu de muitos anos depois voltei.'"
        ),
        makeSentence(
          "q4-s20",
          ["“", "以后", "，", "米娅", "会", "帮", "很", "多", "人", "。", "”"],
          "'Yǐhòu, Mǐyà huì bāng hěn duō rén.'",
          "'No futuro, Mia vai salvar muitas pessoas.'",
          "'Depois/futuro, Mia vai ajudar muito muitas pessoas.'"
        ),
        makeSentence(
          "q4-s21",
          ["“", "是", "十", "年", "以后", "的", "米娅", "叫", "我", "回来", "的", "！", "”"],
          "'Shì shí nián yǐhòu de Mǐyà jiào wǒ huílái de!'",
          "'Foi a Mia de daqui a dez anos quem me mandou voltar!'",
          "'É dez anos depois de Mia mandou eu voltar [ênfase]!'"
        ),
        makeSentence(
          "q4-s22",
          ["“", "以后", "的", "她", "叫", "我", "帮", "你们", "活", "下去", "。", "”"],
          "'Yǐhòu de tā jiào wǒ bāng nǐmen huó xiàqù.'",
          "'Ela, no futuro, me mandou ajudar vocês a sobreviverem.'",
          "'Depois de ela mandou eu ajudar vocês viver continuar.'"
        ),
        makeSentence(
          "q4-s23",
          ["米娅", "看着", "汤姆", "的", "眼睛", "，", "没有", "说话", "。"],
          "Mǐyà kànzhe Tāngmǔ de yǎnjing, méiyǒu shuōhuà.",
          "Mia encarou os olhos de Tom, sem dizer uma palavra.",
          "Mia olhando Tom de olhos, não falou."
        ),
        makeSentence(
          "q4-s24",
          ["前面", "的", "机器人", "找", "过来", "了", "！"],
          "Qiánmiàn de jīqìrén zhǎo guòlái le!",
          "O robô caçador lá na frente tinha os encontrado aqui!",
          "Frente de robô procurou até-aqui!"
        ),
        makeSentence(
          "q4-s25",
          ["汤姆", "打开", "门", "，", "下", "了", "车", "。"],
          "Tāngmǔ dǎkāi mén, xià le chē.",
          "Tom abriu a porta e saiu do carro.",
          "Tom abriu porta, desceu [aspecto] carro."
        ),
        makeSentence(
          "q4-s26",
          ["他", "对", "大卫", "说", "：", "“", "你", "来", "开车", "，", "快", "走", "！", "”"],
          "Tā duì Dàwèi shuō: 'Nǐ lái kāichē, kuài zǒu!'",
          "Ele disse a David: 'Assuma o volante e vá rápido!'",
          "Ele para David disse: 'Você venha dirigir-carro, rápido vá!'"
        ),
        makeSentence(
          "q4-s27",
          ["米娅", "问", "：", "“", "那", "你", "呢", "？", "你", "以后", "还", "回来", "吗", "？", "”"],
          "Mǐyà wèn: 'Nà nǐ ne? Nǐ yǐhòu hái huílái ma?'",
          "Mia perguntou: 'E você? Você ainda vai voltar depois?'",
          "Mia perguntou: 'Então você [e quanto a]? Você depois ainda volta [pergunta]?'"
        ),
        makeSentence(
          "q4-s28",
          ["汤姆", "看着", "米娅", "，", "说", "：", "“", "我", "会", "回来", "的", "。", "”"],
          "Tāngmǔ kànzhe Mǐyà, shuō: 'Wǒ huì huílái de.'",
          "Tom olhou para Mia e disse: 'Eu vou voltar.'",
          "Tom olhando Mia, disse: 'Eu vou voltar [certeza].'",
          [
            {
              pattern: "会...的 (huì...de) — promessa ou certeza futura",
              explanationPt:
                "A estrutura 会 + Verbo + 的 expressa convicção absoluta no futuro — exatamente como o famoso 'I'll be back': 我会回来的.",
              hskLevel: 1,
            },
          ]
        ),
        makeSentence(
          "q4-s29",
          ["大卫", "开车", "走", "了", "，", "车", "开", "得", "很", "快", "。"],
          "Dàwèi kāichē zǒu le, chē kāi de hěn kuài.",
          "David acelerou o carro e partiu em alta velocidade.",
          "David dirigiu-carro foi-embora, carro dirige [grau] muito rápido."
        ),
        makeSentence(
          "q4-s30",
          ["米娅", "看着", "后面", "，", "看见", "两", "个", "机器人", "站", "在", "黑夜", "里", "。"],
          "Mǐyà kànzhe hòumiàn, kànjiàn liǎng ge jīqìrén zhàn zài hēiyè lǐ.",
          "Mia olhou para trás e viu os dois robôs parados na noite escura.",
          "Mia olhando atrás, viu dois [cl.] robôs parados em noite-escura dentro."
        ),
        makeSentence(
          "q4-s31",
          ["车里", "的", "小黑", "不", "叫", "了", "，", "坐在", "米娅", "旁边", "。"],
          "Chē lǐ de Xiǎohēi bú jiào le, zuò zài Mǐyà pángbiān.",
          "Dentro do carro, Xiaohei parou de latir e sentou-se ao lado de Mia.",
          "Carro-dentro de Xiaohei não late mais, sentado em Mia ao-lado."
        ),
        makeSentence(
          "q4-s32",
          ["明天", "还", "很", "远", "，", "但是", "他们", "都", "知道", "："],
          "Míngtiān hái hěn yuǎn, dànshì tāmen dōu zhīdào:",
          "O amanhã ainda estava distante, mas todos eles sabiam:",
          "Amanhã ainda muito longe, mas eles todos sabem:"
        ),
        makeSentence(
          "q4-s33",
          ["以后", "，", "他们", "的", "朋友", "还", "会", "回来", "。"],
          "Yǐhòu, tāmen de péngyou hái huì huílái.",
          "No futuro, o amigo deles ainda voltaria.",
          "Depois/futuro, eles de amigo ainda vai voltar."
        ),
        makeSentence(
          "q4-s34",
          ["以后", "，", "天", "会", "亮", "，", "明天", "会", "来", "。"],
          "Yǐhòu, tiān huì liàng, míngtiān huì lái.",
          "No futuro, o dia iria amanhecer, e o amanhã chegaria.",
          "Depois/futuro, céu vai clarear, amanhã vai vir."
        ),
      ],
    },
  ],
};
