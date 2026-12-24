import type { HskAudioLine, HskKeyVocab, HskTextOption } from "@/types/hsk-exam";

/**
 * Banco expandido de itens HSK 1 (3.0) para geração dinâmica de provas (anti-decoreba).
 * Cada pool alimenta uma das 8 partes oficiais do exame, permitindo milhares de
 * combinações inéditas com V/F dinâmico, distratores sorteados e embaralhamento A-E.
 */

export interface BankListeningTfItem {
  id: string;
  audioLines: HskAudioLine[];
  trueImageId: string;
  falseImageIds: string[];
  trueExplanationPt: string;
  falseExplanationPrefixPt: string;
  keyVocab: HskKeyVocab[];
}

export interface BankListeningImg3Item {
  id: string;
  audioLines: HskAudioLine[];
  correctImageId: string;
  distractorImageIds: string[];
  explanationPt: string;
  keyVocab: HskKeyVocab[];
}

export interface BankListeningDialogueImgItem {
  id: string;
  audioLines: HskAudioLine[];
  imageId: string;
  explanationPt: string;
  keyVocab: HskKeyVocab[];
}

export interface BankListeningMcqItem {
  id: string;
  audioLines: HskAudioLine[];
  options: [
    Omit<HskTextOption, "label"> & { isCorrect: boolean },
    Omit<HskTextOption, "label"> & { isCorrect: boolean },
    Omit<HskTextOption, "label"> & { isCorrect: boolean }
  ];
  explanationPt: string;
  keyVocab: HskKeyVocab[];
}

export interface BankReadingTfItem {
  id: string;
  promptHanzi: string;
  promptPinyin: string;
  promptTranslationPt: string;
  trueImageId: string;
  falseImageIds: string[];
  trueExplanationPt: string;
  falseExplanationPrefixPt: string;
  keyVocab: HskKeyVocab[];
}

export interface BankReadingMatchImgItem {
  id: string;
  promptHanzi: string;
  promptPinyin: string;
  promptTranslationPt: string;
  imageId: string;
  explanationPt: string;
  keyVocab: HskKeyVocab[];
}

export interface BankReadingDialoguePair {
  id: string;
  /** Grupo semântico para evitar pares ambíguos na mesma prova */
  topicGroup: string;
  promptHanzi: string;
  promptPinyin: string;
  promptTranslationPt: string;
  replyHanzi: string;
  replyPinyin: string;
  replyTranslationPt: string;
  explanationPt: string;
  keyVocab: HskKeyVocab[];
}

export interface BankReadingFillBlankItem {
  id: string;
  /** Categoria gramatical/semântica para evitar duas palavras intercambiáveis na mesma prova */
  slotGroup: string;
  wordHanzi: string;
  wordPinyin: string;
  wordTranslationPt: string;
  promptHanzi: string;
  promptPinyin: string;
  secondLineHanzi?: string;
  secondLinePinyin?: string;
  promptTranslationPt: string;
  explanationPt: string;
  keyVocab: HskKeyVocab[];
}

// ============================================================================
// POOL 1 — AUDIÇÃO PARTE 1 (V/F dinâmico com imagem) · 12 itens
// ============================================================================
export const BANK_LISTENING_TF: BankListeningTfItem[] = [
  {
    id: "ltf-01",
    trueImageId: "drinking-tea",
    falseImageIds: ["hot-coffee", "eating-rice", "reading-book"],
    audioLines: [
      {
        speaker: "F",
        text: "他在喝茶。",
        pinyin: "Tā zài hē chá.",
        translationPt: "Ele está bebendo chá.",
        audioUrl: "/audio/hsk1/simulado-01/q01-1.mp3",
      },
    ],
    trueExplanationPt: "“他在喝茶” (Ele está bebendo chá) corresponde à cena da imagem.",
    falseExplanationPrefixPt: "O áudio diz “他在喝茶” (Ele está bebendo chá), o que não combina com a imagem exibida.",
    keyVocab: [
      { hanzi: "喝", pinyin: "hē", meaningPt: "beber", hskLevel: 1 },
      { hanzi: "茶", pinyin: "chá", meaningPt: "chá", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-02",
    trueImageId: "cooking-kitchen",
    falseImageIds: ["reading-book", "eating-noodles", "buying-clothes"],
    audioLines: [
      {
        speaker: "M",
        text: "她在做饭。",
        pinyin: "Tā zài zuòfàn.",
        translationPt: "Ela está cozinhando.",
        audioUrl: "/audio/hsk1/simulado-01/q02-1.mp3",
      },
    ],
    trueExplanationPt: "“做饭” significa cozinhar, combinando perfeitamente com a cena na cozinha.",
    falseExplanationPrefixPt: "O áudio diz “做饭” (cozinhar), mas a imagem mostra outra atividade.",
    keyVocab: [{ hanzi: "做饭", pinyin: "zuòfàn", meaningPt: "cozinhar", hskLevel: 1 }],
  },
  {
    id: "ltf-03",
    trueImageId: "sleeping-bed",
    falseImageIds: ["working-computer", "reading-book", "watching-tv"],
    audioLines: [
      {
        speaker: "F",
        text: "晚上十点了，她在睡觉。",
        pinyin: "Wǎnshang shí diǎn le, tā zài shuìjiào.",
        translationPt: "Já são dez da noite, ela está dormindo.",
        audioUrl: "/audio/hsk1/simulado-01/q03-1.mp3",
      },
    ],
    trueExplanationPt: "“睡觉” significa dormir, exatamente o que aparece na imagem.",
    falseExplanationPrefixPt: "O áudio fala em dormir (“睡觉”), mas a imagem mostra outra situação.",
    keyVocab: [
      { hanzi: "晚上", pinyin: "wǎnshang", meaningPt: "noite", hskLevel: 1 },
      { hanzi: "睡觉", pinyin: "shuìjiào", meaningPt: "dormir", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-04",
    trueImageId: "raining-umbrella",
    falseImageIds: ["sunny-beach", "bicycle-park", "playing-football"],
    audioLines: [
      {
        speaker: "F",
        text: "今天下雨了。",
        pinyin: "Jīntiān xiàyǔ le.",
        translationPt: "Hoje está chovendo.",
        audioUrl: "/audio/hsk1/simulado-01/q05-1.mp3",
      },
    ],
    trueExplanationPt: "“下雨” significa chover, combinando com o guarda-chuva na chuva.",
    falseExplanationPrefixPt: "O áudio diz “今天下雨了” (hoje está chovendo), o que não bate com a imagem.",
    keyVocab: [{ hanzi: "下雨", pinyin: "xiàyǔ", meaningPt: "chover", hskLevel: 1 }],
  },
  {
    id: "ltf-05",
    trueImageId: "reading-book",
    falseImageIds: ["sleeping-bed", "watching-tv", "cooking-kitchen"],
    audioLines: [
      {
        speaker: "M",
        text: "学生正在看书。",
        pinyin: "Xuésheng zhèngzài kànshū.",
        translationPt: "O estudante está lendo um livro.",
        audioUrl: "/audio/hsk1/bank/ltf-05.mp3",
      },
    ],
    trueExplanationPt: "“学生正在看书” (O estudante está lendo um livro) corresponde exatamente à imagem.",
    falseExplanationPrefixPt: "O áudio diz que o estudante está lendo um livro (“看书”), mas a imagem mostra outra cena.",
    keyVocab: [
      { hanzi: "学生", pinyin: "xuésheng", meaningPt: "estudante", hskLevel: 1 },
      { hanzi: "看书", pinyin: "kànshū", meaningPt: "ler livro", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-06",
    trueImageId: "three-apples",
    falseImageIds: ["eating-rice", "cup-on-table", "eating-noodles"],
    audioLines: [
      {
        speaker: "F",
        text: "桌子上有三个苹果。",
        pinyin: "Zhuōzi shàng yǒu sān gè píngguǒ.",
        translationPt: "Há três maçãs em cima da mesa.",
        audioUrl: "/audio/hsk1/bank/ltf-06.mp3",
      },
    ],
    trueExplanationPt: "“三个苹果” (três maçãs) corresponde exatamente às três maçãs no prato.",
    falseExplanationPrefixPt: "O áudio fala em três maçãs sobre a mesa (“三个苹果”), mas a imagem mostra outra coisa.",
    keyVocab: [
      { hanzi: "桌子", pinyin: "zhuōzi", meaningPt: "mesa", hskLevel: 1 },
      { hanzi: "苹果", pinyin: "píngguǒ", meaningPt: "maçã", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-07",
    trueImageId: "watching-tv",
    falseImageIds: ["reading-book", "calling-phone", "working-computer"],
    audioLines: [
      {
        speaker: "M",
        text: "他们在家里看电视。",
        pinyin: "Tāmen zài jiālǐ kàn diànshì.",
        translationPt: "Eles estão assistindo televisão em casa.",
        audioUrl: "/audio/hsk1/bank/ltf-07.mp3",
      },
    ],
    trueExplanationPt: "“看电视” significa assistir TV, correspondendo ao casal no sofá.",
    falseExplanationPrefixPt: "O áudio diz “看电视” (assistir TV), mas a imagem mostra outra atividade.",
    keyVocab: [{ hanzi: "电视", pinyin: "diànshì", meaningPt: "televisão", hskLevel: 1 }],
  },
  {
    id: "ltf-08",
    trueImageId: "eating-rice",
    falseImageIds: ["drinking-tea", "cooking-kitchen", "buying-fruit"],
    audioLines: [
      {
        speaker: "F",
        text: "他在吃米饭。",
        pinyin: "Tā zài chī mǐfàn.",
        translationPt: "Ele está comendo arroz.",
        audioUrl: "/audio/hsk1/bank/ltf-08.mp3",
      },
    ],
    trueExplanationPt: "“吃米饭” significa comer arroz, combinando com a tigela de arroz e hashis.",
    falseExplanationPrefixPt: "O áudio diz “吃米饭” (comer arroz), o que não corresponde à imagem.",
    keyVocab: [{ hanzi: "米饭", pinyin: "mǐfàn", meaningPt: "arroz cozido", hskLevel: 1 }],
  },
  {
    id: "ltf-09",
    trueImageId: "dog-on-sofa",
    falseImageIds: ["cat-under-chair", "cup-on-table", "sleeping-bed"],
    audioLines: [
      {
        speaker: "M",
        text: "这只小狗很可爱。",
        pinyin: "Zhè zhī xiǎo gǒu hěn kě'ài.",
        translationPt: "Este cachorrinho é muito fofo.",
        audioUrl: "/audio/hsk1/bank/ltf-09.mp3",
      },
    ],
    trueExplanationPt: "“小狗” significa cachorrinho, combinando com a imagem do cão no sofá.",
    falseExplanationPrefixPt: "O áudio fala de um cachorrinho (“小狗”), mas a imagem não mostra um cachorro.",
    keyVocab: [{ hanzi: "狗", pinyin: "gǒu", meaningPt: "cachorro", hskLevel: 1 }],
  },
  {
    id: "ltf-10",
    trueImageId: "playing-football",
    falseImageIds: ["bicycle-park", "watching-movie", "student-backpack"],
    audioLines: [
      {
        speaker: "F",
        text: "他们非常喜欢踢足球。",
        pinyin: "Tāmen fēicháng xǐhuan tī zúqiú.",
        translationPt: "Eles gostam muito de jogar futebol.",
        audioUrl: "/audio/hsk1/bank/ltf-10.mp3",
      },
    ],
    trueExplanationPt: "“踢足球” significa jogar futebol, exatamente o que a cena mostra.",
    falseExplanationPrefixPt: "O áudio diz “踢足球” (jogar futebol), mas a imagem mostra outra cena.",
    keyVocab: [{ hanzi: "踢足球", pinyin: "tī zúqiú", meaningPt: "jogar futebol", hskLevel: 1 }],
  },
  {
    id: "ltf-11",
    trueImageId: "listening-music",
    falseImageIds: ["calling-phone", "writing-desk", "teacher-classroom"],
    audioLines: [
      {
        speaker: "M",
        text: "妹妹在听音乐。",
        pinyin: "Mèimei zài tīng yīnyuè.",
        translationPt: "A irmã mais nova está ouvindo música.",
        audioUrl: "/audio/hsk1/bank/ltf-11.mp3",
      },
    ],
    trueExplanationPt: "“听音乐” significa ouvir música, combinando com a jovem usando fones.",
    falseExplanationPrefixPt: "O áudio fala em ouvir música (“听音乐”), mas a imagem mostra outra atividade.",
    keyVocab: [
      { hanzi: "妹妹", pinyin: "mèimei", meaningPt: "irmã mais nova", hskLevel: 1 },
      { hanzi: "音乐", pinyin: "yīnyuè", meaningPt: "música", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-12",
    trueImageId: "writing-desk",
    falseImageIds: ["working-computer", "eating-rice", "sleeping-bed"],
    audioLines: [
      {
        speaker: "F",
        text: "他在本子上写汉字。",
        pinyin: "Tā zài běnzi shàng xiě Hànzì.",
        translationPt: "Ele está escrevendo caracteres chineses no caderno.",
        audioUrl: "/audio/hsk1/bank/ltf-12.mp3",
      },
    ],
    trueExplanationPt: "“写汉字” significa escrever caracteres chineses, combinando com a imagem.",
    falseExplanationPrefixPt: "O áudio fala em escrever no caderno (“写汉字”), mas a imagem mostra outra cena.",
    keyVocab: [
      { hanzi: "写", pinyin: "xiě", meaningPt: "escrever", hskLevel: 1 },
      { hanzi: "汉字", pinyin: "Hànzì", meaningPt: "caractere chinês", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-13",
    trueImageId: "swimming-pool",
    falseImageIds: ["running-park", "playing-basketball", "playing-football"],
    audioLines: [
      {
        speaker: "M",
        text: "夏天他每天都去游泳。",
        pinyin: "Xiàtiān tā měitiān dōu qù yóuyǒng.",
        translationPt: "No verão ele vai nadar todos os dias.",
        audioUrl: "/audio/hsk1/bank/ltf-13.mp3",
      },
    ],
    trueExplanationPt: "“游泳” significa nadar, combinando com a cena da piscina.",
    falseExplanationPrefixPt: "O áudio diz “游泳” (nadar), mas a imagem mostra outro esporte.",
    keyVocab: [
      { hanzi: "夏天", pinyin: "xiàtiān", meaningPt: "verão", hskLevel: 1 },
      { hanzi: "游泳", pinyin: "yóuyǒng", meaningPt: "nadar", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-14",
    trueImageId: "running-park",
    falseImageIds: ["swimming-pool", "bicycle-park", "sleeping-bed"],
    audioLines: [
      {
        speaker: "F",
        text: "早上他在公园里跑步。",
        pinyin: "Zǎoshang tā zài gōngyuán lǐ pǎobù.",
        translationPt: "De manhã ele corre no parque.",
        audioUrl: "/audio/hsk1/bank/ltf-14.mp3",
      },
    ],
    trueExplanationPt: "“跑步” significa correr, combinando com a imagem do jovem correndo no parque.",
    falseExplanationPrefixPt: "O áudio diz “跑步” (correr), mas a imagem mostra outra atividade.",
    keyVocab: [{ hanzi: "跑步", pinyin: "pǎobù", meaningPt: "correr", hskLevel: 1 }],
  },
  {
    id: "ltf-15",
    trueImageId: "eating-dumplings",
    falseImageIds: ["eating-noodles", "eating-rice", "birthday-cake"],
    audioLines: [
      {
        speaker: "M",
        text: "今天晚上我们吃饺子。",
        pinyin: "Jīntiān wǎnshang wǒmen chī jiǎozi.",
        translationPt: "Hoje à noite nós comemos guioza (jiaozi).",
        audioUrl: "/audio/hsk1/bank/ltf-15.mp3",
      },
    ],
    trueExplanationPt: "“饺子” são os tradicionais guiozas chineses exibidos no prato.",
    falseExplanationPrefixPt: "O áudio fala em comer guioza (“吃饺子”), mas a imagem mostra outro alimento.",
    keyVocab: [{ hanzi: "饺子", pinyin: "jiǎozi", meaningPt: "guioza / jiaozi", hskLevel: 1 }],
  },
  {
    id: "ltf-16",
    trueImageId: "snowing-winter",
    falseImageIds: ["sunny-beach", "raining-umbrella", "swimming-pool"],
    audioLines: [
      {
        speaker: "F",
        text: "冬天很冷，外面下雪了。",
        pinyin: "Dōngtiān hěn lěng, wàimian xiàxuě le.",
        translationPt: "O inverno é muito frio, está nevando lá fora.",
        audioUrl: "/audio/hsk1/bank/ltf-16.mp3",
      },
    ],
    trueExplanationPt: "“冬天” (inverno) e “下雪” (nevar) correspondem exatamente à imagem.",
    falseExplanationPrefixPt: "O áudio fala de inverno frio e neve (“冬天”, “下雪”), o que não combina com a imagem.",
    keyVocab: [
      { hanzi: "冬天", pinyin: "dōngtiān", meaningPt: "inverno", hskLevel: 1 },
      { hanzi: "下雪", pinyin: "xiàxuě", meaningPt: "nevar", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-17",
    trueImageId: "singing-song",
    falseImageIds: ["listening-music", "calling-phone", "reading-newspaper"],
    audioLines: [
      {
        speaker: "M",
        text: "她唱歌非常好听。",
        pinyin: "Tā chànggē fēicháng hǎotīng.",
        translationPt: "Ela canta muito bem (agradável de ouvir).",
        audioUrl: "/audio/hsk1/bank/ltf-17.mp3",
      },
    ],
    trueExplanationPt: "“唱歌” significa cantar, combinando com a jovem com microfone.",
    falseExplanationPrefixPt: "O áudio diz “唱歌” (cantar), mas a imagem mostra outra ação.",
    keyVocab: [{ hanzi: "唱歌", pinyin: "chànggē", meaningPt: "cantar", hskLevel: 1 }],
  },
  {
    id: "ltf-18",
    trueImageId: "taking-photo",
    falseImageIds: ["watching-movie", "calling-phone", "buying-clothes"],
    audioLines: [
      {
        speaker: "F",
        text: "旅游的时候，他喜欢照相。",
        pinyin: "Lǚyóu de shíhou, tā xǐhuan zhàoxiàng.",
        translationPt: "Quando viaja, ele gosta de tirar fotos.",
        audioUrl: "/audio/hsk1/bank/ltf-18.mp3",
      },
    ],
    trueExplanationPt: "“旅游” (viajar) e “照相” (tirar foto) correspondem ao turista com câmera.",
    falseExplanationPrefixPt: "O áudio fala em tirar fotos (“照相”), mas a imagem mostra outra cena.",
    keyVocab: [
      { hanzi: "旅游", pinyin: "lǚyóu", meaningPt: "viajar (turismo)", hskLevel: 1 },
      { hanzi: "照相", pinyin: "zhàoxiàng", meaningPt: "tirar foto", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-19",
    trueImageId: "playing-basketball",
    falseImageIds: ["playing-football", "running-park", "swimming-pool"],
    audioLines: [
      {
        speaker: "M",
        text: "下课以后，同学们一起打篮球。",
        pinyin: "Xiàkè yǐhòu, tóngxuémen yìqǐ dǎ lánqiú.",
        translationPt: "Depois da aula, os colegas jogam basquete juntos.",
        audioUrl: "/audio/hsk1/bank/ltf-19.mp3",
      },
    ],
    trueExplanationPt: "“打篮球” significa jogar basquete.",
    falseExplanationPrefixPt: "O áudio diz “打篮球” (jogar basquete), mas a imagem mostra outro esporte.",
    keyVocab: [
      { hanzi: "下课", pinyin: "xiàkè", meaningPt: "terminar a aula", hskLevel: 1 },
      { hanzi: "打篮球", pinyin: "dǎ lánqiú", meaningPt: "jogar basquete", hskLevel: 1 },
    ],
  },
  {
    id: "ltf-20",
    trueImageId: "reading-newspaper",
    falseImageIds: ["reading-book", "working-computer", "watching-tv"],
    audioLines: [
      {
        speaker: "F",
        text: "爷爷每天早上都看报纸。",
        pinyin: "Yéye měitiān zǎoshang dōu kàn bàozhǐ.",
        translationPt: "O avô lê jornal todas as manhãs.",
        audioUrl: "/audio/hsk1/bank/ltf-20.mp3",
      },
    ],
    trueExplanationPt: "“看报纸” significa ler jornal, combinando com o senhor na poltrona.",
    falseExplanationPrefixPt: "O áudio diz “看报纸” (ler jornal), mas a imagem mostra outra atividade.",
    keyVocab: [{ hanzi: "报纸", pinyin: "bàozhǐ", meaningPt: "jornal", hskLevel: 1 }],
  },
];

// ============================================================================
// POOL 2 — AUDIÇÃO PARTE 2 (1 frase + 3 imagens A/B/C) · 10 itens
// ============================================================================
export const BANK_LISTENING_IMG3: BankListeningImg3Item[] = [
  {
    id: "li3-01",
    correctImageId: "calling-phone",
    distractorImageIds: ["watching-tv", "writing-desk", "listening-music", "working-computer"],
    audioLines: [
      {
        speaker: "M",
        text: "姐姐在给朋友打电话。",
        pinyin: "Jiějie zài gěi péngyou dǎ diànhuà.",
        translationPt: "A irmã mais velha está ligando para um amigo.",
        audioUrl: "/audio/hsk1/simulado-01/q06-1.mp3",
      },
    ],
    explanationPt: "“打电话” significa telefonar / fazer uma ligação.",
    keyVocab: [
      { hanzi: "姐姐", pinyin: "jiějie", meaningPt: "irmã mais velha", hskLevel: 1 },
      { hanzi: "打电话", pinyin: "dǎ diànhuà", meaningPt: "telefonar", hskLevel: 1 },
    ],
  },
  {
    id: "li3-02",
    correctImageId: "cat-under-chair",
    distractorImageIds: ["dog-on-sofa", "cup-on-table", "sleeping-bed", "three-apples"],
    audioLines: [
      {
        speaker: "F",
        text: "小猫在椅子下面。",
        pinyin: "Xiǎo māo zài yǐzi xiàmian.",
        translationPt: "O gatinho está debaixo da cadeira.",
        audioUrl: "/audio/hsk1/simulado-01/q07-1.mp3",
      },
    ],
    explanationPt: "“小猫” (gatinho) + “椅子下面” (debaixo da cadeira).",
    keyVocab: [
      { hanzi: "猫", pinyin: "māo", meaningPt: "gato", hskLevel: 1 },
      { hanzi: "椅子", pinyin: "yǐzi", meaningPt: "cadeira", hskLevel: 1 },
      { hanzi: "下面", pinyin: "xiàmian", meaningPt: "debaixo", hskLevel: 1 },
    ],
  },
  {
    id: "li3-03",
    correctImageId: "buying-clothes",
    distractorImageIds: ["buying-fruit", "cooking-kitchen", "eating-rice", "hotel-room"],
    audioLines: [
      {
        speaker: "F",
        text: "我想去商店买新衣服。",
        pinyin: "Wǒ xiǎng qù shāngdiàn mǎi xīn yīfu.",
        translationPt: "Eu quero ir à loja comprar roupas novas.",
        audioUrl: "/audio/hsk1/simulado-01/q08-1.mp3",
      },
    ],
    explanationPt: "“商店” (loja) e “买新衣服” (comprar roupas novas).",
    keyVocab: [
      { hanzi: "商店", pinyin: "shāngdiàn", meaningPt: "loja", hskLevel: 1 },
      { hanzi: "衣服", pinyin: "yīfu", meaningPt: "roupas", hskLevel: 1 },
    ],
  },
  {
    id: "li3-04",
    correctImageId: "clock-330",
    distractorImageIds: ["clock-8am", "clock-10am"],
    audioLines: [
      {
        speaker: "M",
        text: "现在是下午三点半。",
        pinyin: "Xiànzài shì xiàwǔ sān diǎn bàn.",
        translationPt: "Agora são três e meia da tarde.",
        audioUrl: "/audio/hsk1/simulado-01/q09-1.mp3",
      },
    ],
    explanationPt: "“三点半” significa 3:30 (três horas e meia).",
    keyVocab: [
      { hanzi: "下午", pinyin: "xiàwǔ", meaningPt: "tarde", hskLevel: 1 },
      { hanzi: "半", pinyin: "bàn", meaningPt: "meio / meia", hskLevel: 1 },
    ],
  },
  {
    id: "li3-05",
    correctImageId: "flying-plane",
    distractorImageIds: ["taking-taxi", "riding-train", "bicycle-park"],
    audioLines: [
      {
        speaker: "F",
        text: "爸爸明天坐飞机去北京。",
        pinyin: "Bàba míngtiān zuò fēijī qù Běijīng.",
        translationPt: "O papai vai a Pequim de avião amanhã.",
        audioUrl: "/audio/hsk1/simulado-01/q10-1.mp3",
      },
    ],
    explanationPt: "“坐飞机” significa viajar de avião.",
    keyVocab: [{ hanzi: "飞机", pinyin: "fēijī", meaningPt: "avião", hskLevel: 1 }],
  },
  {
    id: "li3-06",
    correctImageId: "taking-taxi",
    distractorImageIds: ["riding-train", "flying-plane", "bicycle-park"],
    audioLines: [
      {
        speaker: "M",
        text: "我们坐出租车去火车站吧。",
        pinyin: "Wǒmen zuò chūzūchē qù huǒchēzhàn ba.",
        translationPt: "Vamos de táxi para a estação de trem.",
        audioUrl: "/audio/hsk1/bank/li3-06.mp3",
      },
    ],
    explanationPt: "“坐出租车” significa pegar um táxi.",
    keyVocab: [{ hanzi: "出租车", pinyin: "chūzūchē", meaningPt: "táxi", hskLevel: 1 }],
  },
  {
    id: "li3-07",
    correctImageId: "clock-8am",
    distractorImageIds: ["clock-330", "clock-10am"],
    audioLines: [
      {
        speaker: "F",
        text: "我每天早上八点去上班。",
        pinyin: "Wǒ měitiān zǎoshang bā diǎn qù shàngbān.",
        translationPt: "Eu vou trabalhar todos os dias às oito da manhã.",
        audioUrl: "/audio/hsk1/bank/li3-07.mp3",
      },
    ],
    explanationPt: "“八点” significa oito horas em ponto (8:00).",
    keyVocab: [
      { hanzi: "每天", pinyin: "měitiān", meaningPt: "todos os dias", hskLevel: 1 },
      { hanzi: "上班", pinyin: "shàngbān", meaningPt: "ir trabalhar", hskLevel: 1 },
    ],
  },
  {
    id: "li3-08",
    correctImageId: "riding-train",
    distractorImageIds: ["flying-plane", "taking-taxi", "bicycle-park"],
    audioLines: [
      {
        speaker: "M",
        text: "下个星期我坐火车去上海。",
        pinyin: "Xià gè xīngqī wǒ zuò huǒchē qù Shànghǎi.",
        translationPt: "Na próxima semana eu vou de trem para Xangai.",
        audioUrl: "/audio/hsk1/bank/li3-08.mp3",
      },
    ],
    explanationPt: "“坐火车” significa ir de trem.",
    keyVocab: [{ hanzi: "火车", pinyin: "huǒchē", meaningPt: "trem", hskLevel: 1 }],
  },
  {
    id: "li3-09",
    correctImageId: "cup-on-table",
    distractorImageIds: ["three-apples", "eating-noodles", "hot-coffee"],
    audioLines: [
      {
        speaker: "F",
        text: "桌子上面有一个水杯。",
        pinyin: "Zhuōzi shàngmian yǒu yí gè shuǐbēi.",
        translationPt: "Há um copo de água em cima da mesa.",
        audioUrl: "/audio/hsk1/bank/li3-09.mp3",
      },
    ],
    explanationPt: "“桌子上面” (em cima da mesa) + “水杯” (copo de água).",
    keyVocab: [
      { hanzi: "上面", pinyin: "shàngmian", meaningPt: "em cima", hskLevel: 1 },
      { hanzi: "杯子", pinyin: "bēizi", meaningPt: "copo / xícara", hskLevel: 1 },
    ],
  },
  {
    id: "li3-10",
    correctImageId: "family-dinner",
    distractorImageIds: ["eating-rice", "cooking-kitchen", "watching-movie"],
    audioLines: [
      {
        speaker: "M",
        text: "晚上我们一家人一起吃晚饭。",
        pinyin: "Wǎnshang wǒmen yì jiā rén yìqǐ chī wǎnfàn.",
        translationPt: "À noite nossa família janta junta.",
        audioUrl: "/audio/hsk1/bank/li3-10.mp3",
      },
    ],
    explanationPt: "“一家人一起吃晚饭” significa uma família jantando junta.",
    keyVocab: [
      { hanzi: "一起", pinyin: "yìqǐ", meaningPt: "juntos", hskLevel: 1 },
      { hanzi: "晚饭", pinyin: "wǎnfàn", meaningPt: "jantar", hskLevel: 1 },
    ],
  },
  {
    id: "li3-11",
    correctImageId: "supermarket-shopping",
    distractorImageIds: ["buying-clothes", "buying-fruit", "library-books"],
    audioLines: [
      {
        speaker: "F",
        text: "妈妈去超市买东西了。",
        pinyin: "Māma qù chāoshì mǎi dōngxi le.",
        translationPt: "A mamãe foi ao supermercado fazer compras.",
        audioUrl: "/audio/hsk1/bank/li3-11.mp3",
      },
    ],
    explanationPt: "“超市” (supermercado) + “买东西” (fazer compras).",
    keyVocab: [
      { hanzi: "超市", pinyin: "chāoshì", meaningPt: "supermercado", hskLevel: 1 },
      { hanzi: "东西", pinyin: "dōngxi", meaningPt: "coisas / compras", hskLevel: 1 },
    ],
  },
  {
    id: "li3-12",
    correctImageId: "taking-bus",
    distractorImageIds: ["taking-taxi", "riding-train", "flying-plane"],
    audioLines: [
      {
        speaker: "M",
        text: "我每天坐公共汽车去公司上班。",
        pinyin: "Wǒ měitiān zuò gōnggòng qìchē qù gōngsī shàngbān.",
        translationPt: "Todos os dias eu vou de ônibus trabalhar na empresa.",
        audioUrl: "/audio/hsk1/bank/li3-12.mp3",
      },
    ],
    explanationPt: "“公共汽车” significa ônibus público.",
    keyVocab: [
      { hanzi: "公共汽车", pinyin: "gōnggòng qìchē", meaningPt: "ônibus", hskLevel: 1 },
      { hanzi: "公司", pinyin: "gōngsī", meaningPt: "empresa", hskLevel: 1 },
    ],
  },
  {
    id: "li3-13",
    correctImageId: "airport-luggage",
    distractorImageIds: ["riding-train", "hotel-room", "taking-taxi"],
    audioLines: [
      {
        speaker: "F",
        text: "他已经到机场了，准备坐飞机。",
        pinyin: "Tā yǐjīng dào jīchǎng le, zhǔnbèi zuò fēijī.",
        translationPt: "Ele já chegou ao aeroporto e está se preparando para pegar o avião.",
        audioUrl: "/audio/hsk1/bank/li3-13.mp3",
      },
    ],
    explanationPt: "“机场” (aeroporto) e “已经” (já) apontam para a cena no terminal do aeroporto.",
    keyVocab: [
      { hanzi: "机场", pinyin: "jīchǎng", meaningPt: "aeroporto", hskLevel: 1 },
      { hanzi: "已经", pinyin: "yǐjīng", meaningPt: "já", hskLevel: 1 },
    ],
  },
  {
    id: "li3-14",
    correctImageId: "birthday-cake",
    distractorImageIds: ["eating-dumplings", "family-dinner", "giving-gift"],
    audioLines: [
      {
        speaker: "M",
        text: "今天是妹妹的生日，我们买了大蛋糕。",
        pinyin: "Jīntiān shì mèimei de shēngrì, wǒmen mǎi le dà dàngāo.",
        translationPt: "Hoje é aniversário da irmã mais nova, compramos um bolo grande.",
        audioUrl: "/audio/hsk1/bank/li3-14.mp3",
      },
    ],
    explanationPt: "“生日” (aniversário) e “蛋糕” (bolo).",
    keyVocab: [{ hanzi: "生日", pinyin: "shēngrì", meaningPt: "aniversário", hskLevel: 1 }],
  },
  {
    id: "li3-15",
    correctImageId: "clock-12pm",
    distractorImageIds: ["clock-8am", "clock-330", "clock-10am"],
    audioLines: [
      {
        speaker: "F",
        text: "现在中午十二点了，我们去吃午饭吧。",
        pinyin: "Xiànzài zhōngwǔ shí'èr diǎn le, wǒmen qù chī wǔfàn ba.",
        translationPt: "Agora é meio-dia (12:00), vamos almoçar.",
        audioUrl: "/audio/hsk1/bank/li3-15.mp3",
      },
    ],
    explanationPt: "“中午十二点” significa 12:00 (meio-dia em ponto).",
    keyVocab: [{ hanzi: "午饭", pinyin: "wǔfàn", meaningPt: "almoço", hskLevel: 1 }],
  },
  {
    id: "li3-16",
    correctImageId: "drinking-milk",
    distractorImageIds: ["hot-coffee", "drinking-tea", "drinking-water"],
    audioLines: [
      {
        speaker: "M",
        text: "我每天早饭都喝一杯牛奶。",
        pinyin: "Wǒ měitiān zǎofàn dōu hē yì bēi niúnǎi.",
        translationPt: "No café da manhã todos os dias eu bebo um copo de leite.",
        audioUrl: "/audio/hsk1/bank/li3-16.mp3",
      },
    ],
    explanationPt: "“牛奶” significa leite.",
    keyVocab: [
      { hanzi: "早饭", pinyin: "zǎofàn", meaningPt: "café da manhã", hskLevel: 1 },
      { hanzi: "牛奶", pinyin: "niúnǎi", meaningPt: "leite", hskLevel: 1 },
    ],
  },
  {
    id: "li3-17",
    correctImageId: "washing-hands",
    distractorImageIds: ["drinking-water", "cooking-kitchen", "opening-door"],
    audioLines: [
      {
        speaker: "F",
        text: "吃饭以前，请先去洗手。",
        pinyin: "Chīfàn yǐqián, qǐng xiān qù xǐshǒu.",
        translationPt: "Antes de comer, por favor vá lavar as mãos primeiro.",
        audioUrl: "/audio/hsk1/bank/li3-17.mp3",
      },
    ],
    explanationPt: "“洗手” significa lavar as mãos; “以前” significa antes.",
    keyVocab: [
      { hanzi: "以前", pinyin: "yǐqián", meaningPt: "antes", hskLevel: 1 },
      { hanzi: "洗", pinyin: "xǐ", meaningPt: "lavar", hskLevel: 1 },
    ],
  },
  {
    id: "li3-18",
    correctImageId: "giving-gift",
    distractorImageIds: ["birthday-cake", "buying-clothes", "opening-door"],
    audioLines: [
      {
        speaker: "M",
        text: "这是我送给你的生日礼物。",
        pinyin: "Zhè shì wǒ sònggěi nǐ de shēngrì lǐwù.",
        translationPt: "Este é o presente de aniversário que estou dando para você.",
        audioUrl: "/audio/hsk1/bank/li3-18.mp3",
      },
    ],
    explanationPt: "“送给” (dar/presentear) + “礼物” (presente).",
    keyVocab: [
      { hanzi: "送", pinyin: "sòng", meaningPt: "dar de presente / enviar", hskLevel: 1 },
      { hanzi: "礼物", pinyin: "lǐwù", meaningPt: "presente", hskLevel: 1 },
    ],
  },
];

// ============================================================================
// POOL 3 — AUDIÇÃO PARTE 3 (Diálogos F+M + imagem compartilhada) · 10 itens
// ============================================================================
export const BANK_LISTENING_DIALOGUE_IMG: BankListeningDialogueImgItem[] = [
  {
    id: "ldi-01",
    imageId: "working-computer",
    audioLines: [
      {
        speaker: "F",
        text: "你在干什么呢？",
        pinyin: "Nǐ zài gàn shénme ne?",
        translationPt: "O que você está fazendo?",
        audioUrl: "/audio/hsk1/simulado-01/q11-1.mp3",
      },
      {
        speaker: "M",
        text: "我在用电脑工作。",
        pinyin: "Wǒ zài yòng diànnǎo gōngzuò.",
        translationPt: "Estou trabalhando no computador.",
        audioUrl: "/audio/hsk1/simulado-01/q11-2.mp3",
      },
    ],
    explanationPt: "“用电脑工作” significa trabalhar usando o computador.",
    keyVocab: [
      { hanzi: "电脑", pinyin: "diànnǎo", meaningPt: "computador", hskLevel: 1 },
      { hanzi: "工作", pinyin: "gōngzuò", meaningPt: "trabalhar", hskLevel: 1 },
    ],
  },
  {
    id: "ldi-02",
    imageId: "doctor-hospital",
    audioLines: [
      {
        speaker: "M",
        text: "你哥哥在哪里工作？",
        pinyin: "Nǐ gēge zài nǎlǐ gōngzuò?",
        translationPt: "Onde seu irmão mais velho trabalha?",
        audioUrl: "/audio/hsk1/simulado-01/q12-1.mp3",
      },
      {
        speaker: "F",
        text: "他是医生，在医院工作。",
        pinyin: "Tā shì yīshēng, zài yīyuàn gōngzuò.",
        translationPt: "Ele é médico, trabalha no hospital.",
        audioUrl: "/audio/hsk1/simulado-01/q12-2.mp3",
      },
    ],
    explanationPt: "“医生” (médico) + “医院” (hospital).",
    keyVocab: [
      { hanzi: "医生", pinyin: "yīshēng", meaningPt: "médico", hskLevel: 1 },
      { hanzi: "医院", pinyin: "yīyuàn", meaningPt: "hospital", hskLevel: 1 },
    ],
  },
  {
    id: "ldi-03",
    imageId: "watching-movie",
    audioLines: [
      {
        speaker: "F",
        text: "我们今天晚上去看电影吧！",
        pinyin: "Wǒmen jīntiān wǎnshang qù kàn diànyǐng ba!",
        translationPt: "Vamos ao cinema assistir a um filme hoje à noite!",
        audioUrl: "/audio/hsk1/simulado-01/q13-1.mp3",
      },
      {
        speaker: "M",
        text: "好的，我非常喜欢看电影。",
        pinyin: "Hǎo de, wǒ fēicháng xǐhuan kàn diànyǐng.",
        translationPt: "Combinado, eu gosto muito de ver filmes.",
        audioUrl: "/audio/hsk1/simulado-01/q13-2.mp3",
      },
    ],
    explanationPt: "“看电影” significa assistir a um filme no cinema.",
    keyVocab: [{ hanzi: "电影", pinyin: "diànyǐng", meaningPt: "filme", hskLevel: 1 }],
  },
  {
    id: "ldi-04",
    imageId: "teacher-classroom",
    audioLines: [
      {
        speaker: "M",
        text: "王老师今天来上课了吗？",
        pinyin: "Wáng lǎoshī jīntiān lái shàngkè le ma?",
        translationPt: "A professora Wang veio dar aula hoje?",
        audioUrl: "/audio/hsk1/simulado-01/q14-1.mp3",
      },
      {
        speaker: "F",
        text: "来了，她正在教室里上课呢。",
        pinyin: "Lái le, tā zhèngzài jiàoshì lǐ shàngkè ne.",
        translationPt: "Veio sim, ela está dando aula na sala agora.",
        audioUrl: "/audio/hsk1/simulado-01/q14-2.mp3",
      },
    ],
    explanationPt: "“老师” (professora) + “教室里上课” (dando aula na sala).",
    keyVocab: [
      { hanzi: "老师", pinyin: "lǎoshī", meaningPt: "professor(a)", hskLevel: 1 },
      { hanzi: "上课", pinyin: "shàngkè", meaningPt: "dar/ter aula", hskLevel: 1 },
    ],
  },
  {
    id: "ldi-05",
    imageId: "buying-fruit",
    audioLines: [
      {
        speaker: "F",
        text: "请问，这里的水果多少钱？",
        pinyin: "Qǐngwèn, zhèlǐ de shuǐguǒ duōshao qián?",
        translationPt: "Com licença, quanto custam as frutas aqui?",
        audioUrl: "/audio/hsk1/simulado-01/q15-1.mp3",
      },
      {
        speaker: "M",
        text: "苹果六块，非常好吃。",
        pinyin: "Píngguǒ liù kuài, fēicháng hǎochī.",
        translationPt: "As maçãs são seis yuans, muito gostosas.",
        audioUrl: "/audio/hsk1/simulado-01/q15-2.mp3",
      },
    ],
    explanationPt: "“水果” (frutas) e “苹果六块” (maçãs seis yuans).",
    keyVocab: [{ hanzi: "水果", pinyin: "shuǐguǒ", meaningPt: "fruta", hskLevel: 1 }],
  },
  {
    id: "ldi-06",
    imageId: "library-books",
    audioLines: [
      {
        speaker: "M",
        text: "下午你去哪儿？",
        pinyin: "Xiàwǔ nǐ qù nǎr?",
        translationPt: "Onde você vai à tarde?",
        audioUrl: "/audio/hsk1/bank/ldi-06-1.mp3",
      },
      {
        speaker: "F",
        text: "我去图书馆借两本书。",
        pinyin: "Wǒ qù túshūguǎn jiè liǎng běn shū.",
        translationPt: "Vou à biblioteca pegar dois livros emprestados.",
        audioUrl: "/audio/hsk1/bank/ldi-06-2.mp3",
      },
    ],
    explanationPt: "“图书馆” significa biblioteca.",
    keyVocab: [{ hanzi: "图书馆", pinyin: "túshūguǎn", meaningPt: "biblioteca", hskLevel: 1 }],
  },
  {
    id: "ldi-07",
    imageId: "eating-noodles",
    audioLines: [
      {
        speaker: "F",
        text: "中午你想吃什么？",
        pinyin: "Zhōngwǔ nǐ xiǎng chī shénme?",
        translationPt: "O que você quer comer no almoço?",
        audioUrl: "/audio/hsk1/bank/ldi-07-1.mp3",
      },
      {
        speaker: "M",
        text: "我想吃一碗热面条。",
        pinyin: "Wǒ xiǎng chī yì wǎn rè miàntiáo.",
        translationPt: "Quero comer uma tigela de macarrão quente.",
        audioUrl: "/audio/hsk1/bank/ldi-07-2.mp3",
      },
    ],
    explanationPt: "“热面条” significa macarrão quente.",
    keyVocab: [{ hanzi: "面条", pinyin: "miàntiáo", meaningPt: "macarrão", hskLevel: 1 }],
  },
  {
    id: "ldi-08",
    imageId: "hotel-room",
    audioLines: [
      {
        speaker: "M",
        text: "这个宾馆的房间怎么样？",
        pinyin: "Zhège bīnguǎn de fángjiān zěnmeyàng?",
        translationPt: "Como é o quarto deste hotel?",
        audioUrl: "/audio/hsk1/bank/ldi-08-1.mp3",
      },
      {
        speaker: "F",
        text: "很大，也很干净，住着很舒服。",
        pinyin: "Hěn dà, yě hěn gānjìng, zhùzhe hěn shūfu.",
        translationPt: "É bem grande e muito limpo, confortável para ficar.",
        audioUrl: "/audio/hsk1/bank/ldi-08-2.mp3",
      },
    ],
    explanationPt: "“宾馆的房间” significa quarto de hotel.",
    keyVocab: [{ hanzi: "房间", pinyin: "fángjiān", meaningPt: "quarto", hskLevel: 1 }],
  },
  {
    id: "ldi-09",
    imageId: "hot-coffee",
    audioLines: [
      {
        speaker: "F",
        text: "你想喝茶还是喝咖啡？",
        pinyin: "Nǐ xiǎng hē chá háishi hē kāfēi?",
        translationPt: "Você quer beber chá ou café?",
        audioUrl: "/audio/hsk1/bank/ldi-09-1.mp3",
      },
      {
        speaker: "M",
        text: "给我一杯热咖啡吧，谢谢。",
        pinyin: "Gěi wǒ yì bēi rè kāfēi ba, xièxie.",
        translationPt: "Me dê uma xícara de café quente, obrigado.",
        audioUrl: "/audio/hsk1/bank/ldi-09-2.mp3",
      },
    ],
    explanationPt: "Ele pede especificamente “热咖啡” (café quente).",
    keyVocab: [{ hanzi: "咖啡", pinyin: "kāfēi", meaningPt: "café", hskLevel: 1 }],
  },
  {
    id: "ldi-10",
    imageId: "bicycle-park",
    audioLines: [
      {
        speaker: "M",
        text: "你每天怎么去学校？",
        pinyin: "Nǐ měitiān zěnme qù xuéxiào?",
        translationPt: "Como você vai para a escola todos os dias?",
        audioUrl: "/audio/hsk1/bank/ldi-10-1.mp3",
      },
      {
        speaker: "F",
        text: "我骑自行车去，只要十分钟。",
        pinyin: "Wǒ qí zìxíngchē qù, zhǐyào shí fēnzhōng.",
        translationPt: "Eu vou de bicicleta, leva só dez minutos.",
        audioUrl: "/audio/hsk1/bank/ldi-10-2.mp3",
      },
    ],
    explanationPt: "“骑自行车” significa andar/ir de bicicleta.",
    keyVocab: [{ hanzi: "自行车", pinyin: "zìxíngchē", meaningPt: "bicicleta", hskLevel: 1 }],
  },
  {
    id: "ldi-11",
    imageId: "supermarket-shopping",
    audioLines: [
      {
        speaker: "F",
        text: "家里没有鸡蛋和水果了。",
        pinyin: "Jiālǐ méiyǒu jīdàn hé shuǐguǒ le.",
        translationPt: "Não tem mais ovos nem frutas em casa.",
        audioUrl: "/audio/hsk1/bank/ldi-11-1.mp3",
      },
      {
        speaker: "M",
        text: "没关系，我现在去超市买。",
        pinyin: "Méi guānxi, wǒ xiànzài qù chāoshì mǎi.",
        translationPt: "Sem problemas, eu vou agora ao supermercado comprar.",
        audioUrl: "/audio/hsk1/bank/ldi-11-2.mp3",
      },
    ],
    explanationPt: "“去超市买” significa ir ao supermercado comprar.",
    keyVocab: [
      { hanzi: "鸡蛋", pinyin: "jīdàn", meaningPt: "ovo", hskLevel: 1 },
      { hanzi: "超市", pinyin: "chāoshì", meaningPt: "supermercado", hskLevel: 1 },
    ],
  },
  {
    id: "ldi-12",
    imageId: "swimming-pool",
    audioLines: [
      {
        speaker: "M",
        text: "今天天气太热了，你有什么打算？",
        pinyin: "Jīntiān tiānqì tài rè le, nǐ yǒu shénme dǎsuàn?",
        translationPt: "Hoje está muito quente, o que você planeja fazer?",
        audioUrl: "/audio/hsk1/bank/ldi-12-1.mp3",
      },
      {
        speaker: "F",
        text: "下午我想去游泳，很凉快。",
        pinyin: "Xiàwǔ wǒ xiǎng qù yóuyǒng, hěn liángkuai.",
        translationPt: "À tarde eu quero ir nadar, é bem refrescante.",
        audioUrl: "/audio/hsk1/bank/ldi-12-2.mp3",
      },
    ],
    explanationPt: "Ela responde “我想去游泳” (quero ir nadar).",
    keyVocab: [{ hanzi: "游泳", pinyin: "yóuyǒng", meaningPt: "nadar", hskLevel: 1 }],
  },
  {
    id: "ldi-13",
    imageId: "eating-dumplings",
    audioLines: [
      {
        speaker: "F",
        text: "你最喜欢吃什么中国菜？",
        pinyin: "Nǐ zuì xǐhuan chī shénme Zhōngguó cài?",
        translationPt: "Qual comida chinesa você mais gosta de comer?",
        audioUrl: "/audio/hsk1/bank/ldi-13-1.mp3",
      },
      {
        speaker: "M",
        text: "我最喜欢吃饺子。",
        pinyin: "Wǒ zuì xǐhuan chī jiǎozi.",
        translationPt: "Eu gosto mais de comer guioza (jiaozi).",
        audioUrl: "/audio/hsk1/bank/ldi-13-2.mp3",
      },
    ],
    explanationPt: "“最喜欢吃饺子” significa gostar mais de comer guioza.",
    keyVocab: [
      { hanzi: "最", pinyin: "zuì", meaningPt: "mais (superlativo)", hskLevel: 1 },
      { hanzi: "饺子", pinyin: "jiǎozi", meaningPt: "guioza", hskLevel: 1 },
    ],
  },
  {
    id: "ldi-14",
    imageId: "airport-luggage",
    audioLines: [
      {
        speaker: "M",
        text: "你几点的飞机？",
        pinyin: "Nǐ jǐ diǎn de fēijī?",
        translationPt: "Que horas é o seu voo?",
        audioUrl: "/audio/hsk1/bank/ldi-14-1.mp3",
      },
      {
        speaker: "F",
        text: "下午四点，我现在必须去机场了。",
        pinyin: "Xiàwǔ sì diǎn, wǒ xiànzài bìxū qù jīchǎng le.",
        translationPt: "Às quatro da tarde, preciso ir para o aeroporto agora.",
        audioUrl: "/audio/hsk1/bank/ldi-14-2.mp3",
      },
    ],
    explanationPt: "“去机场” significa ir para o aeroporto.",
    keyVocab: [{ hanzi: "机场", pinyin: "jīchǎng", meaningPt: "aeroporto", hskLevel: 1 }],
  },
  {
    id: "ldi-15",
    imageId: "opening-door",
    audioLines: [
      {
        speaker: "F",
        text: "有人敲门，请帮我开一下门吧。",
        pinyin: "Yǒurén qiāomén, qǐng bāng wǒ kāi yíxià mén ba.",
        translationPt: "Tem alguém batendo na porta, por favor me ajude a abrir a porta.",
        audioUrl: "/audio/hsk1/bank/ldi-15-1.mp3",
      },
      {
        speaker: "M",
        text: "好的，我马上去开门。",
        pinyin: "Hǎo de, wǒ mǎshàng qù kāimén.",
        translationPt: "Certo, já vou abrir a porta.",
        audioUrl: "/audio/hsk1/bank/ldi-15-2.mp3",
      },
    ],
    explanationPt: "“开门” significa abrir a porta.",
    keyVocab: [
      { hanzi: "门", pinyin: "mén", meaningPt: "porta", hskLevel: 1 },
      { hanzi: "开", pinyin: "kāi", meaningPt: "abrir / dirigir / ligar", hskLevel: 1 },
    ],
  },
  {
    id: "ldi-16",
    imageId: "drinking-water",
    audioLines: [
      {
        speaker: "M",
        text: "我有点儿渴了，这里有水吗？",
        pinyin: "Wǒ yǒudiǎnr kě le, zhèlǐ yǒu shuǐ ma?",
        translationPt: "Estou com um pouco de sede, tem água aqui?",
        audioUrl: "/audio/hsk1/bank/ldi-16-1.mp3",
      },
      {
        speaker: "F",
        text: "有，请喝这杯水吧。",
        pinyin: "Yǒu, qǐng hē zhè bēi shuǐ ba.",
        translationPt: "Tem sim, por favor beba este copo de água.",
        audioUrl: "/audio/hsk1/bank/ldi-16-2.mp3",
      },
    ],
    explanationPt: "“喝这杯水” significa beber este copo de água.",
    keyVocab: [{ hanzi: "水", pinyin: "shuǐ", meaningPt: "água", hskLevel: 1 }],
  },
  {
    id: "ldi-17",
    imageId: "playing-basketball",
    audioLines: [
      {
        speaker: "F",
        text: "你周末一般做什么运动？",
        pinyin: "Nǐ zhōumò yìbān zuò shénme yùndòng?",
        translationPt: "Que esporte você costuma praticar no fim de semana?",
        audioUrl: "/audio/hsk1/bank/ldi-17-1.mp3",
      },
      {
        speaker: "M",
        text: "我常和朋友一起打篮球。",
        pinyin: "Wǒ cháng hé péngyou yìqǐ dǎ lánqiú.",
        translationPt: "Eu costumo jogar basquete com meus amigos.",
        audioUrl: "/audio/hsk1/bank/ldi-17-2.mp3",
      },
    ],
    explanationPt: "“打篮球” significa jogar basquete.",
    keyVocab: [{ hanzi: "运动", pinyin: "yùndòng", meaningPt: "esporte / exercitar-se", hskLevel: 1 }],
  },
  {
    id: "ldi-18",
    imageId: "taking-photo",
    audioLines: [
      {
        speaker: "M",
        text: "这里的风景太美了！",
        pinyin: "Zhèlǐ de fēngjǐng tài měi le!",
        translationPt: "A paisagem aqui é linda demais!",
        audioUrl: "/audio/hsk1/bank/ldi-18-1.mp3",
      },
      {
        speaker: "F",
        text: "是啊，快帮我照一张相吧。",
        pinyin: "Shì a, kuài bāng wǒ zhào yì zhāng xiàng ba.",
        translationPt: "É mesmo, rápido, tire uma foto minha!",
        audioUrl: "/audio/hsk1/bank/ldi-18-2.mp3",
      },
    ],
    explanationPt: "“照一张相” significa tirar uma foto.",
    keyVocab: [{ hanzi: "快", pinyin: "kuài", meaningPt: "rápido", hskLevel: 1 }],
  },
];

// ============================================================================
// POOL 4 — AUDIÇÃO PARTE 4 (Fala + Pergunta + 3 opções texto) · 10 itens
// ============================================================================
export const BANK_LISTENING_MCQ: BankListeningMcqItem[] = [
  {
    id: "lmq-01",
    audioLines: [
      {
        speaker: "F",
        text: "明天是星期六，我们不用上班。",
        pinyin: "Míngtiān shì xīngqīliù, wǒmen búyòng shàngbān.",
        translationPt: "Amanhã é sábado, não precisamos trabalhar.",
        audioUrl: "/audio/hsk1/simulado-01/q16-1.mp3",
      },
      {
        speaker: "M",
        text: "今天是星期几？",
        pinyin: "Jīntiān shì xīngqījǐ?",
        translationPt: "Que dia da semana é hoje?",
        audioUrl: "/audio/hsk1/simulado-01/q16-2.mp3",
      },
    ],
    options: [
      { hanzi: "星期四", pinyin: "xīngqīsì", translationPt: "quinta-feira", isCorrect: false },
      { hanzi: "星期五", pinyin: "xīngqīwǔ", translationPt: "sexta-feira", isCorrect: true },
      { hanzi: "星期六", pinyin: "xīngqīliù", translationPt: "sábado", isCorrect: false },
    ],
    explanationPt: "Se amanhã é sábado (星期六), então hoje é sexta-feira (星期五).",
    keyVocab: [{ hanzi: "星期五", pinyin: "xīngqīwǔ", meaningPt: "sexta-feira", hskLevel: 1 }],
  },
  {
    id: "lmq-02",
    audioLines: [
      {
        speaker: "M",
        text: "我学习汉语两年了，我的汉语老师姓李。",
        pinyin: "Wǒ xuéxí Hànyǔ liǎng nián le, wǒ de Hànyǔ lǎoshī xìng Lǐ.",
        translationPt: "Estudo mandarim há dois anos, meu professor tem sobrenome Li.",
        audioUrl: "/audio/hsk1/simulado-01/q17-1.mp3",
      },
      {
        speaker: "F",
        text: "他学习汉语多长时间了？",
        pinyin: "Tā xuéxí Hànyǔ duō cháng shíjiān le?",
        translationPt: "Há quanto tempo ele estuda mandarim?",
        audioUrl: "/audio/hsk1/simulado-01/q17-2.mp3",
      },
    ],
    options: [
      { hanzi: "两年", pinyin: "liǎng nián", translationPt: "dois anos", isCorrect: true },
      { hanzi: "三年", pinyin: "sān nián", translationPt: "três anos", isCorrect: false },
      { hanzi: "两个月", pinyin: "liǎng gè yuè", translationPt: "dois meses", isCorrect: false },
    ],
    explanationPt: "O falante afirma diretamente: “我学习汉语两年了” (dois anos).",
    keyVocab: [{ hanzi: "汉语", pinyin: "Hànyǔ", meaningPt: "língua chinesa", hskLevel: 1 }],
  },
  {
    id: "lmq-03",
    audioLines: [
      {
        speaker: "F",
        text: "对不起，我不能去你的生日晚会了，我妈妈生病了。",
        pinyin: "Duìbuqǐ, wǒ bù néng qù nǐ de shēngrì wǎnhuì le, wǒ māma shēngbìng le.",
        translationPt: "Desculpe, não posso ir à sua festa de aniversário, minha mãe ficou doente.",
        audioUrl: "/audio/hsk1/simulado-01/q18-1.mp3",
      },
      {
        speaker: "M",
        text: "谁生病了？",
        pinyin: "Shéi shēngbìng le?",
        translationPt: "Quem ficou doente?",
        audioUrl: "/audio/hsk1/simulado-01/q18-2.mp3",
      },
    ],
    options: [
      { hanzi: "爸爸", pinyin: "bàba", translationPt: "papai", isCorrect: false },
      { hanzi: "弟弟", pinyin: "dìdi", translationPt: "irmão mais novo", isCorrect: false },
      { hanzi: "妈妈", pinyin: "māma", translationPt: "mamãe", isCorrect: true },
    ],
    explanationPt: "Ela diz “我妈妈生病了” (minha mãe ficou doente).",
    keyVocab: [{ hanzi: "生病", pinyin: "shēngbìng", meaningPt: "ficar doente", hskLevel: 1 }],
  },
  {
    id: "lmq-04",
    audioLines: [
      {
        speaker: "M",
        text: "这个饭店的菜很好吃，但是离我家有点儿远。",
        pinyin: "Zhège fàndiàn de cài hěn hǎochī, dànshì lí wǒ jiā yǒudiǎnr yuǎn.",
        translationPt: "A comida deste restaurante é muito gostosa, mas é um pouco longe da minha casa.",
        audioUrl: "/audio/hsk1/simulado-01/q19-1.mp3",
      },
      {
        speaker: "F",
        text: "这个饭店的菜怎么样？",
        pinyin: "Zhège fàndiàn de cài zěnmeyàng?",
        translationPt: "Como é a comida deste restaurante?",
        audioUrl: "/audio/hsk1/simulado-01/q19-2.mp3",
      },
    ],
    options: [
      { hanzi: "很好吃", pinyin: "hěn hǎochī", translationPt: "muito gostosa", isCorrect: true },
      { hanzi: "很贵", pinyin: "hěn guì", translationPt: "muito cara", isCorrect: false },
      { hanzi: "很少", pinyin: "hěn shǎo", translationPt: "muito pouca", isCorrect: false },
    ],
    explanationPt: "O áudio afirma “这个饭店的菜很好吃” (muito gostosa).",
    keyVocab: [{ hanzi: "好吃", pinyin: "hǎochī", meaningPt: "gostoso", hskLevel: 1 }],
  },
  {
    id: "lmq-05",
    audioLines: [
      {
        speaker: "F",
        text: "上午九点半，我和同学一起去公园走路。",
        pinyin: "Shàngwǔ jiǔ diǎn bàn, wǒ hé tóngxué yìqǐ qù gōngyuán zǒulù.",
        translationPt: "Às nove e meia da manhã, eu e meu colega vamos caminhar no parque.",
        audioUrl: "/audio/hsk1/simulado-01/q20-1.mp3",
      },
      {
        speaker: "M",
        text: "她和谁一起去公园？",
        pinyin: "Tā hé shéi yìqǐ qù gōngyuán?",
        translationPt: "Com quem ela vai ao parque?",
        audioUrl: "/audio/hsk1/simulado-01/q20-2.mp3",
      },
    ],
    options: [
      { hanzi: "老师", pinyin: "lǎoshī", translationPt: "professor(a)", isCorrect: false },
      { hanzi: "同学", pinyin: "tóngxué", translationPt: "colega de classe", isCorrect: true },
      { hanzi: "妹妹", pinyin: "mèimei", translationPt: "irmã mais nova", isCorrect: false },
    ],
    explanationPt: "Ela diz “我和同学一起去公园” (com o colega de classe).",
    keyVocab: [{ hanzi: "同学", pinyin: "tóngxué", meaningPt: "colega de classe", hskLevel: 1 }],
  },
  {
    id: "lmq-06",
    audioLines: [
      {
        speaker: "M",
        text: "这件白色的衣服两百块，那件蓝色的三百块。",
        pinyin: "Zhè jiàn báisè de yīfu liǎng bǎi kuài, nà jiàn lánsè de sān bǎi kuài.",
        translationPt: "Esta roupa branca custa 200 yuans, aquela azul custa 300 yuans.",
        audioUrl: "/audio/hsk1/bank/lmq-06-1.mp3",
      },
      {
        speaker: "F",
        text: "白色的衣服多少钱？",
        pinyin: "Báisè de yīfu duōshao qián?",
        translationPt: "Quanto custa a roupa branca?",
        audioUrl: "/audio/hsk1/bank/lmq-06-2.mp3",
      },
    ],
    options: [
      { hanzi: "一百块", pinyin: "yì bǎi kuài", translationPt: "100 yuans", isCorrect: false },
      { hanzi: "两百块", pinyin: "liǎng bǎi kuài", translationPt: "200 yuans", isCorrect: true },
      { hanzi: "三百块", pinyin: "sān bǎi kuài", translationPt: "300 yuans", isCorrect: false },
    ],
    explanationPt: "A roupa branca (“白色的衣服”) custa 200 yuans (“两百块”); 300 é a azul.",
    keyVocab: [{ hanzi: "白色", pinyin: "báisè", meaningPt: "cor branca", hskLevel: 1 }],
  },
  {
    id: "lmq-07",
    audioLines: [
      {
        speaker: "F",
        text: "我女儿今年七岁了，她非常喜欢画画。",
        pinyin: "Wǒ nǚ'ér jīnnián qī suì le, tā fēicháng xǐhuan huàhuà.",
        translationPt: "Minha filha tem sete anos este ano, ela adora desenhar.",
        audioUrl: "/audio/hsk1/bank/lmq-07-1.mp3",
      },
      {
        speaker: "M",
        text: "她女儿今年几岁了？",
        pinyin: "Tā nǚ'ér jīnnián jǐ suì le?",
        translationPt: "Quantos anos a filha dela tem este ano?",
        audioUrl: "/audio/hsk1/bank/lmq-07-2.mp3",
      },
    ],
    options: [
      { hanzi: "五岁", pinyin: "wǔ suì", translationPt: "cinco anos", isCorrect: false },
      { hanzi: "七岁", pinyin: "qī suì", translationPt: "sete anos", isCorrect: true },
      { hanzi: "九岁", pinyin: "jiǔ suì", translationPt: "nove anos", isCorrect: false },
    ],
    explanationPt: "Ela afirma “我女儿今年七岁了” (sete anos).",
    keyVocab: [
      { hanzi: "女儿", pinyin: "nǚ'ér", meaningPt: "filha", hskLevel: 1 },
      { hanzi: "岁", pinyin: "suì", meaningPt: "anos de idade", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-08",
    audioLines: [
      {
        speaker: "M",
        text: "张先生不在办公室，他去上海出差了。",
        pinyin: "Zhāng xiānsheng bú zài bàngōngshì, tā qù Shànghǎi chūchāi le.",
        translationPt: "O Sr. Zhang não está no escritório, ele viajou a trabalho para Xangai.",
        audioUrl: "/audio/hsk1/bank/lmq-08-1.mp3",
      },
      {
        speaker: "F",
        text: "张先生现在在哪儿？",
        pinyin: "Zhāng xiānsheng xiànzài zài nǎr?",
        translationPt: "Onde o Sr. Zhang está agora?",
        audioUrl: "/audio/hsk1/bank/lmq-08-2.mp3",
      },
    ],
    options: [
      { hanzi: "北京", pinyin: "Běijīng", translationPt: "Pequim", isCorrect: false },
      { hanzi: "办公室", pinyin: "bàngōngshì", translationPt: "escritório", isCorrect: false },
      { hanzi: "上海", pinyin: "Shànghǎi", translationPt: "Xangai", isCorrect: true },
    ],
    explanationPt: "Ele não está no escritório (“不在办公室”), foi para Xangai (“去上海”).",
    keyVocab: [{ hanzi: "先生", pinyin: "xiānsheng", meaningPt: "senhor", hskLevel: 1 }],
  },
  {
    id: "lmq-09",
    audioLines: [
      {
        speaker: "F",
        text: "我们八点一刻开会，请大家早一点儿来。",
        pinyin: "Wǒmen bā diǎn yí kè kāihuì, qǐng dàjiā zǎo yìdiǎnr lái.",
        translationPt: "Teremos reunião às 8:15, por favor cheguem um pouco mais cedo.",
        audioUrl: "/audio/hsk1/bank/lmq-09-1.mp3",
      },
      {
        speaker: "M",
        text: "他们几点开会？",
        pinyin: "Tāmen jǐ diǎn kāihuì?",
        translationPt: "Que horas eles têm reunião?",
        audioUrl: "/audio/hsk1/bank/lmq-09-2.mp3",
      },
    ],
    options: [
      { hanzi: "八点", pinyin: "bā diǎn", translationPt: "8:00", isCorrect: false },
      { hanzi: "八点十五分", pinyin: "bā diǎn shíwǔ fēn", translationPt: "8:15", isCorrect: true },
      { hanzi: "八点半", pinyin: "bā diǎn bàn", translationPt: "8:30", isCorrect: false },
    ],
    explanationPt: "“八点一刻” (um quarto depois das oito) equivale a “八点十五分” (8:15).",
    keyVocab: [{ hanzi: "大家", pinyin: "dàjiā", meaningPt: "todos / pessoal", hskLevel: 1 }],
  },
  {
    id: "lmq-10",
    audioLines: [
      {
        speaker: "M",
        text: "我的手机找不到了，你能给我打个电话吗？",
        pinyin: "Wǒ de shǒujī zhǎobudào le, nǐ néng gěi wǒ dǎ gè diànhuà ma?",
        translationPt: "Não consigo encontrar meu celular, você pode me ligar?",
        audioUrl: "/audio/hsk1/bank/lmq-10-1.mp3",
      },
      {
        speaker: "F",
        text: "他找不到什么了？",
        pinyin: "Tā zhǎobudào shénme le?",
        translationPt: "O que ele não consegue encontrar?",
        audioUrl: "/audio/hsk1/bank/lmq-10-2.mp3",
      },
    ],
    options: [
      { hanzi: "电脑", pinyin: "diànnǎo", translationPt: "computador", isCorrect: false },
      { hanzi: "手机", pinyin: "shǒujī", translationPt: "celular", isCorrect: true },
      { hanzi: "杯子", pinyin: "bēizi", translationPt: "copo", isCorrect: false },
    ],
    explanationPt: "Ele diz “我的手机找不到了” (não consigo encontrar meu celular).",
    keyVocab: [{ hanzi: "手机", pinyin: "shǒujī", meaningPt: "celular", hskLevel: 1 }],
  },
  {
    id: "lmq-11",
    audioLines: [
      {
        speaker: "F",
        text: "因为今天下雨，所以我坐公共汽车去学校，没有骑自行车。",
        pinyin: "Yīnwèi jīntiān xiàyǔ, suǒyǐ wǒ zuò gōnggòng qìchē qù xuéxiào, méiyǒu qí zìxíngchē.",
        translationPt: "Como hoje está chovendo, fui de ônibus para a escola, não fui de bicicleta.",
        audioUrl: "/audio/hsk1/bank/lmq-11-1.mp3",
      },
      {
        speaker: "M",
        text: "她今天怎么去学校？",
        pinyin: "Tā jīntiān zěnme qù xuéxiào?",
        translationPt: "Como ela foi para a escola hoje?",
        audioUrl: "/audio/hsk1/bank/lmq-11-2.mp3",
      },
    ],
    options: [
      { hanzi: "坐公共汽车", pinyin: "zuò gōnggòng qìchē", translationPt: "de ônibus", isCorrect: true },
      { hanzi: "骑自行车", pinyin: "qí zìxíngchē", translationPt: "de bicicleta", isCorrect: false },
      { hanzi: "走路", pinyin: "zǒulù", translationPt: "a pé", isCorrect: false },
    ],
    explanationPt: "Ela usou “因为…所以…” (porque... então...) explicando que foi de ônibus (“坐公共汽车”).",
    keyVocab: [
      { hanzi: "因为", pinyin: "yīnwèi", meaningPt: "porque", hskLevel: 1 },
      { hanzi: "所以", pinyin: "suǒyǐ", meaningPt: "portanto / então", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-12",
    audioLines: [
      {
        speaker: "M",
        text: "昨天是五月十号，明天是我的生日。",
        pinyin: "Zuótiān shì wǔyuè shí hào, míngtiān shì wǒ de shēngrì.",
        translationPt: "Ontem foi 10 de maio, amanhã é o meu aniversário.",
        audioUrl: "/audio/hsk1/bank/lmq-12-1.mp3",
      },
      {
        speaker: "F",
        text: "他的生日是几月几号？",
        pinyin: "Tā de shēngrì shì jǐ yuè jǐ hào?",
        translationPt: "Em que mês e dia é o aniversário dele?",
        audioUrl: "/audio/hsk1/bank/lmq-12-2.mp3",
      },
    ],
    options: [
      { hanzi: "五月十号", pinyin: "wǔyuè shí hào", translationPt: "10 de maio", isCorrect: false },
      { hanzi: "五月十一号", pinyin: "wǔyuè shíyī hào", translationPt: "11 de maio", isCorrect: false },
      { hanzi: "五月十二号", pinyin: "wǔyuè shí'èr hào", translationPt: "12 de maio", isCorrect: true },
    ],
    explanationPt: "Ontem foi dia 10 → hoje é dia 11 → amanhã (aniversário) é 12 de maio (“五月十二号”).",
    keyVocab: [
      { hanzi: "昨天", pinyin: "zuótiān", meaningPt: "ontem", hskLevel: 1 },
      { hanzi: "号", pinyin: "hào", meaningPt: "dia do mês / número", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-13",
    audioLines: [
      {
        speaker: "F",
        text: "我哥哥比我高，他一米八。",
        pinyin: "Wǒ gēge bǐ wǒ gāo, tā yì mǐ bā.",
        translationPt: "Meu irmão mais velho é mais alto do que eu, ele tem 1,80m.",
        audioUrl: "/audio/hsk1/bank/lmq-13-1.mp3",
      },
      {
        speaker: "M",
        text: "谁比较高？",
        pinyin: "Shéi bǐjiào gāo?",
        translationPt: "Quem é mais alto?",
        audioUrl: "/audio/hsk1/bank/lmq-13-2.mp3",
      },
    ],
    options: [
      { hanzi: "哥哥", pinyin: "gēge", translationPt: "irmão mais velho", isCorrect: true },
      { hanzi: "妹妹", pinyin: "mèimei", translationPt: "irmã mais nova", isCorrect: false },
      { hanzi: "姐姐", pinyin: "jiějie", translationPt: "irmã mais velha", isCorrect: false },
    ],
    explanationPt: "“哥哥比我高” usa a estrutura comparativa com “比”: o irmão mais velho é mais alto.",
    keyVocab: [
      { hanzi: "比", pinyin: "bǐ", meaningPt: "comparado a / do que", hskLevel: 1 },
      { hanzi: "高", pinyin: "gāo", meaningPt: "alto", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-14",
    audioLines: [
      {
        speaker: "M",
        text: "这本汉语书很有意思，我已经看了五十页了。",
        pinyin: "Zhè běn Hànyǔ shū hěn yǒuyìsi, wǒ yǐjīng kàn le wǔshí yè le.",
        translationPt: "Este livro de mandarim é muito interessante, eu já li 50 páginas.",
        audioUrl: "/audio/hsk1/bank/lmq-14-1.mp3",
      },
      {
        speaker: "F",
        text: "他觉得这本汉语书怎么样？",
        pinyin: "Tā juéde zhè běn Hànyǔ shū zěnmeyàng?",
        translationPt: "O que ele acha deste livro de mandarim?",
        audioUrl: "/audio/hsk1/bank/lmq-14-2.mp3",
      },
    ],
    options: [
      { hanzi: "太难了", pinyin: "tài nán le", translationPt: "difícil demais", isCorrect: false },
      { hanzi: "很有意思", pinyin: "hěn yǒuyìsi", translationPt: "muito interessante", isCorrect: true },
      { hanzi: "很贵", pinyin: "hěn guì", translationPt: "muito caro", isCorrect: false },
    ],
    explanationPt: "Ele diz diretamente “这本汉语书很有意思” (muito interessante).",
    keyVocab: [
      { hanzi: "觉得", pinyin: "juéde", meaningPt: "achar / sentir", hskLevel: 1 },
      { hanzi: "有意思", pinyin: "yǒuyìsi", meaningPt: "interessante", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-15",
    audioLines: [
      {
        speaker: "F",
        text: "我们公司离地铁站很近，走路只要五分钟。",
        pinyin: "Wǒmen gōngsī lí dìtiězhàn hěn jìn, zǒulù zhǐyào wǔ fēnzhōng.",
        translationPt: "Nossa empresa é muito perto da estação de metrô, a pé leva só 5 minutos.",
        audioUrl: "/audio/hsk1/bank/lmq-15-1.mp3",
      },
      {
        speaker: "M",
        text: "从公司走到地铁站要几分钟？",
        pinyin: "Cóng gōngsī zǒu dào dìtiězhàn yào jǐ fēnzhōng?",
        translationPt: "Quantos minutos leva andando da empresa até o metrô?",
        audioUrl: "/audio/hsk1/bank/lmq-15-2.mp3",
      },
    ],
    options: [
      { hanzi: "五分钟", pinyin: "wǔ fēnzhōng", translationPt: "5 minutos", isCorrect: true },
      { hanzi: "十分钟", pinyin: "shí fēnzhōng", translationPt: "10 minutos", isCorrect: false },
      { hanzi: "十五分钟", pinyin: "shíwǔ fēnzhōng", translationPt: "15 minutos", isCorrect: false },
    ],
    explanationPt: "“走路只要五分钟” = caminhando leva apenas 5 minutos.",
    keyVocab: [
      { hanzi: "近", pinyin: "jìn", meaningPt: "perto", hskLevel: 1 },
      { hanzi: "分钟", pinyin: "fēnzhōng", meaningPt: "minuto", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-16",
    audioLines: [
      {
        speaker: "M",
        text: "今天太累了，我不想出去吃饭，我想早点儿休息。",
        pinyin: "Jīntiān tài lèi le, wǒ bù xiǎng chūqù chīfàn, wǒ xiǎng zǎodiǎnr xiūxi.",
        translationPt: "Hoje estou cansado demais, não quero sair para comer, quero descansar mais cedo.",
        audioUrl: "/audio/hsk1/bank/lmq-16-1.mp3",
      },
      {
        speaker: "F",
        text: "他现在想做什么？",
        pinyin: "Tā xiànzài xiǎng zuò shénme?",
        translationPt: "O que ele quer fazer agora?",
        audioUrl: "/audio/hsk1/bank/lmq-16-2.mp3",
      },
    ],
    options: [
      { hanzi: "去饭店", pinyin: "qù fàndiàn", translationPt: "ir ao restaurante", isCorrect: false },
      { hanzi: "去游泳", pinyin: "qù yóuyǒng", translationPt: "ir nadar", isCorrect: false },
      { hanzi: "早点儿休息", pinyin: "zǎodiǎnr xiūxi", translationPt: "descansar mais cedo", isCorrect: true },
    ],
    explanationPt: "Ele diz “太累了” (cansado demais) e “想早点儿休息” (quer descansar mais cedo).",
    keyVocab: [{ hanzi: "累", pinyin: "lèi", meaningPt: "cansado", hskLevel: 1 }],
  },
  {
    id: "lmq-17",
    audioLines: [
      {
        speaker: "F",
        text: "我们班有二十个学生，十二个女生，八个男生。",
        pinyin: "Wǒmen bān yǒu èrshí gè xuésheng, shí'èr gè nǚshēng, bā gè nánshēng.",
        translationPt: "Nossa turma tem 20 alunos: 12 alunas e 8 alunos.",
        audioUrl: "/audio/hsk1/bank/lmq-17-1.mp3",
      },
      {
        speaker: "M",
        text: "他们班有多少个男生？",
        pinyin: "Tāmen bān yǒu duōshao gè nánshēng?",
        translationPt: "Quantos meninos (alunos homens) há na turma deles?",
        audioUrl: "/audio/hsk1/bank/lmq-17-2.mp3",
      },
    ],
    options: [
      { hanzi: "八个", pinyin: "bā gè", translationPt: "8", isCorrect: true },
      { hanzi: "十二个", pinyin: "shí'èr gè", translationPt: "12", isCorrect: false },
      { hanzi: "二十个", pinyin: "èrshí gè", translationPt: "20", isCorrect: false },
    ],
    explanationPt: "Atenção ao filtro: 20 é o total, 12 são alunas (“女生”) e 8 são alunos (“八个男生”).",
    keyVocab: [
      { hanzi: "班", pinyin: "bān", meaningPt: "turma / classe", hskLevel: 1 },
      { hanzi: "男生", pinyin: "nánshēng", meaningPt: "aluno / rapaz", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-18",
    audioLines: [
      {
        speaker: "M",
        text: "请问，我可以试一下这双黑色的鞋吗？",
        pinyin: "Qǐngwèn, wǒ kěyǐ shì yíxià zhè shuāng hēisè de xié ma?",
        translationPt: "Com licença, posso experimentar este par de sapatos pretos?",
        audioUrl: "/audio/hsk1/bank/lmq-18-1.mp3",
      },
      {
        speaker: "F",
        text: "他现在最可能在哪儿？",
        pinyin: "Tā xiànzài zuì kěnéng zài nǎr?",
        translationPt: "Onde ele provavelmente está agora?",
        audioUrl: "/audio/hsk1/bank/lmq-18-2.mp3",
      },
    ],
    options: [
      { hanzi: "医院", pinyin: "yīyuàn", translationPt: "hospital", isCorrect: false },
      { hanzi: "商店", pinyin: "shāngdiàn", translationPt: "loja", isCorrect: true },
      { hanzi: "图书馆", pinyin: "túshūguǎn", translationPt: "biblioteca", isCorrect: false },
    ],
    explanationPt: "Ele pede para experimentar sapatos pretos (“试一下这双黑色的鞋”), logo está em uma loja (“商店”).",
    keyVocab: [
      { hanzi: "可以", pinyin: "kěyǐ", meaningPt: "poder / ter permissão", hskLevel: 1 },
      { hanzi: "黑色", pinyin: "hēisè", meaningPt: "preto", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-19",
    audioLines: [
      {
        speaker: "F",
        text: "我的汉语说得还不够好，但是我每天都在练习。",
        pinyin: "Wǒ de Hànyǔ shuō de hái búgòu hǎo, dànshì wǒ měitiān dōu zài liànxí.",
        translationPt: "Meu mandarim ainda não é bom o suficiente, mas eu pratico todos os dias.",
        audioUrl: "/audio/hsk1/bank/lmq-19-1.mp3",
      },
      {
        speaker: "M",
        text: "她每天都在做什么？",
        pinyin: "Tā měitiān dōu zài zuò shénme?",
        translationPt: "O que ela faz todos os dias?",
        audioUrl: "/audio/hsk1/bank/lmq-19-2.mp3",
      },
    ],
    options: [
      { hanzi: "练习汉语", pinyin: "liànxí Hànyǔ", translationPt: "praticar mandarim", isCorrect: true },
      { hanzi: "教汉语", pinyin: "jiāo Hànyǔ", translationPt: "ensinar mandarim", isCorrect: false },
      { hanzi: "买书", pinyin: "mǎi shū", translationPt: "comprar livros", isCorrect: false },
    ],
    explanationPt: "Ela diz “每天都在练习” (pratico todos os dias).",
    keyVocab: [
      { hanzi: "但是", pinyin: "dànshì", meaningPt: "mas / porém", hskLevel: 1 },
      { hanzi: "练习", pinyin: "liànxí", meaningPt: "praticar", hskLevel: 1 },
    ],
  },
  {
    id: "lmq-20",
    audioLines: [
      {
        speaker: "M",
        text: "对不起，我忘了带钱包，你能先帮我付钱吗？",
        pinyin: "Duìbuqǐ, wǒ wàng le dài qiánbāo, nǐ néng xiān bāng wǒ fùqián ma?",
        translationPt: "Desculpe, esqueci de trazer a carteira, você pode pagar para mim primeiro?",
        audioUrl: "/audio/hsk1/bank/lmq-20-1.mp3",
      },
      {
        speaker: "F",
        text: "他忘了带什么？",
        pinyin: "Tā wàng le dài shénme?",
        translationPt: "O que ele esqueceu de trazer?",
        audioUrl: "/audio/hsk1/bank/lmq-20-2.mp3",
      },
    ],
    options: [
      { hanzi: "手机", pinyin: "shǒujī", translationPt: "celular", isCorrect: false },
      { hanzi: "书包", pinyin: "shūbāo", translationPt: "mochila", isCorrect: false },
      { hanzi: "钱包", pinyin: "qiánbāo", translationPt: "carteira", isCorrect: true },
    ],
    explanationPt: "“忘了带钱包” significa esquecer de trazer a carteira.",
    keyVocab: [
      { hanzi: "忘", pinyin: "wàng", meaningPt: "esquecer", hskLevel: 1 },
      { hanzi: "钱包", pinyin: "qiánbāo", meaningPt: "carteira", hskLevel: 1 },
    ],
  },
];

// ============================================================================
// POOL 5 — LEITURA PARTE 1 (Palavra/frase + imagem -> V/F dinâmico) · 12 itens
// ============================================================================
export const BANK_READING_TF: BankReadingTfItem[] = [
  {
    id: "rtf-01",
    promptHanzi: "自行车",
    promptPinyin: "zìxíngchē",
    promptTranslationPt: "bicicleta",
    trueImageId: "bicycle-park",
    falseImageIds: ["taking-taxi", "riding-train", "flying-plane"],
    trueExplanationPt: "“自行车” significa bicicleta, combinando com a imagem.",
    falseExplanationPrefixPt: "“自行车” significa bicicleta, mas a imagem mostra outro objeto/transporte.",
    keyVocab: [{ hanzi: "自行车", pinyin: "zìxíngchē", meaningPt: "bicicleta", hskLevel: 1 }],
  },
  {
    id: "rtf-02",
    promptHanzi: "一杯热咖啡",
    promptPinyin: "yì bēi rè kāfēi",
    promptTranslationPt: "uma xícara de café quente",
    trueImageId: "hot-coffee",
    falseImageIds: ["cup-on-table", "eating-noodles", "three-apples"],
    trueExplanationPt: "“一杯热咖啡” (uma xícara de café quente) corresponde exatamente à imagem.",
    falseExplanationPrefixPt: "O texto diz “一杯热咖啡” (café quente), o que não combina com a imagem.",
    keyVocab: [{ hanzi: "咖啡", pinyin: "kāfēi", meaningPt: "café", hskLevel: 1 }],
  },
  {
    id: "rtf-03",
    promptHanzi: "一家人一起吃饭",
    promptPinyin: "yì jiā rén yìqǐ chīfàn",
    promptTranslationPt: "uma família comendo junta",
    trueImageId: "family-dinner",
    falseImageIds: ["watching-movie", "cooking-kitchen", "teacher-classroom"],
    trueExplanationPt: "“一家人一起吃饭” descreve a família reunida à mesa.",
    falseExplanationPrefixPt: "O texto fala de uma família jantando junta, mas a imagem mostra outra cena.",
    keyVocab: [{ hanzi: "家人", pinyin: "jiārén", meaningPt: "familiares", hskLevel: 1 }],
  },
  {
    id: "rtf-04",
    promptHanzi: "踢足球",
    promptPinyin: "tī zúqiú",
    promptTranslationPt: "jogar futebol",
    trueImageId: "playing-football",
    falseImageIds: ["bicycle-park", "student-backpack", "watching-tv"],
    trueExplanationPt: "“踢足球” significa jogar futebol.",
    falseExplanationPrefixPt: "“踢足球” significa jogar futebol, mas a imagem mostra outra atividade.",
    keyVocab: [{ hanzi: "踢足球", pinyin: "tī zúqiú", meaningPt: "jogar futebol", hskLevel: 1 }],
  },
  {
    id: "rtf-05",
    promptHanzi: "今天天气很热",
    promptPinyin: "Jīntiān tiānqì hěn rè",
    promptTranslationPt: "Hoje o tempo está muito quente",
    trueImageId: "sunny-beach",
    falseImageIds: ["raining-umbrella", "sleeping-bed", "library-books"],
    trueExplanationPt: "“天气很热” (tempo muito quente) combina com o sol forte na praia.",
    falseExplanationPrefixPt: "O texto diz que o tempo está muito quente (“很热”), mas a imagem mostra outra cena.",
    keyVocab: [{ hanzi: "热", pinyin: "rè", meaningPt: "quente", hskLevel: 1 }],
  },
  {
    id: "rtf-06",
    promptHanzi: "医生",
    promptPinyin: "yīshēng",
    promptTranslationPt: "médico",
    trueImageId: "doctor-hospital",
    falseImageIds: ["teacher-classroom", "working-computer", "student-backpack"],
    trueExplanationPt: "“医生” significa médico, combinando com o jaleco e estetoscópio.",
    falseExplanationPrefixPt: "“医生” significa médico, mas a imagem mostra outra pessoa/profissão.",
    keyVocab: [{ hanzi: "医生", pinyin: "yīshēng", meaningPt: "médico", hskLevel: 1 }],
  },
  {
    id: "rtf-07",
    promptHanzi: "打电话",
    promptPinyin: "dǎ diànhuà",
    promptTranslationPt: "telefonar / fazer ligação",
    trueImageId: "calling-phone",
    falseImageIds: ["listening-music", "watching-tv", "writing-desk"],
    trueExplanationPt: "“打电话” significa falar ao telefone.",
    falseExplanationPrefixPt: "“打电话” significa telefonar, mas a imagem mostra outra ação.",
    keyVocab: [{ hanzi: "打电话", pinyin: "dǎ diànhuà", meaningPt: "telefonar", hskLevel: 1 }],
  },
  {
    id: "rtf-08",
    promptHanzi: "买衣服",
    promptPinyin: "mǎi yīfu",
    promptTranslationPt: "comprar roupas",
    trueImageId: "buying-clothes",
    falseImageIds: ["buying-fruit", "cooking-kitchen", "hotel-room"],
    trueExplanationPt: "“买衣服” significa comprar roupas.",
    falseExplanationPrefixPt: "“买衣服” significa comprar roupas, o que não bate com a imagem.",
    keyVocab: [{ hanzi: "衣服", pinyin: "yīfu", meaningPt: "roupas", hskLevel: 1 }],
  },
  {
    id: "rtf-09",
    promptHanzi: "坐飞机",
    promptPinyin: "zuò fēijī",
    promptTranslationPt: "andar de avião",
    trueImageId: "flying-plane",
    falseImageIds: ["riding-train", "taking-taxi", "bicycle-park"],
    trueExplanationPt: "“坐飞机” significa viajar de avião.",
    falseExplanationPrefixPt: "“坐飞机” significa viajar de avião, mas a imagem mostra outro meio de transporte.",
    keyVocab: [{ hanzi: "飞机", pinyin: "fēijī", meaningPt: "avião", hskLevel: 1 }],
  },
  {
    id: "rtf-10",
    promptHanzi: "现在十点了",
    promptPinyin: "Xiànzài shí diǎn le",
    promptTranslationPt: "Agora são dez horas",
    trueImageId: "clock-10am",
    falseImageIds: ["clock-8am", "clock-330"],
    trueExplanationPt: "O relógio marca exatamente 10:00 (“十点”).",
    falseExplanationPrefixPt: "O texto diz dez horas (“十点”), mas o relógio marca outro horário.",
    keyVocab: [{ hanzi: "点", pinyin: "diǎn", meaningPt: "hora (em ponto)", hskLevel: 1 }],
  },
  {
    id: "rtf-11",
    promptHanzi: "小猫",
    promptPinyin: "xiǎo māo",
    promptTranslationPt: "gatinho",
    trueImageId: "cat-under-chair",
    falseImageIds: ["dog-on-sofa", "three-apples", "cup-on-table"],
    trueExplanationPt: "“小猫” significa gatinho, correspondendo à imagem.",
    falseExplanationPrefixPt: "“小猫” significa gatinho, mas a imagem não mostra um gato.",
    keyVocab: [{ hanzi: "猫", pinyin: "māo", meaningPt: "gato", hskLevel: 1 }],
  },
  {
    id: "rtf-12",
    promptHanzi: "看电影",
    promptPinyin: "kàn diànyǐng",
    promptTranslationPt: "assistir a um filme",
    trueImageId: "watching-movie",
    falseImageIds: ["watching-tv", "reading-book", "listening-music"],
    trueExplanationPt: "“看电影” significa ver filme no cinema.",
    falseExplanationPrefixPt: "“看电影” significa assistir a um filme no cinema, diferente da cena exibida.",
    keyVocab: [{ hanzi: "电影", pinyin: "diànyǐng", meaningPt: "filme", hskLevel: 1 }],
  },
  {
    id: "rtf-13",
    promptHanzi: "超市",
    promptPinyin: "chāoshì",
    promptTranslationPt: "supermercado",
    trueImageId: "supermarket-shopping",
    falseImageIds: ["library-books", "hotel-room", "doctor-hospital"],
    trueExplanationPt: "“超市” significa supermercado, combinando com o carrinho de compras.",
    falseExplanationPrefixPt: "“超市” significa supermercado, mas a imagem mostra outro local.",
    keyVocab: [{ hanzi: "超市", pinyin: "chāoshì", meaningPt: "supermercado", hskLevel: 1 }],
  },
  {
    id: "rtf-14",
    promptHanzi: "游泳",
    promptPinyin: "yóuyǒng",
    promptTranslationPt: "nadar",
    trueImageId: "swimming-pool",
    falseImageIds: ["running-park", "playing-basketball", "playing-football"],
    trueExplanationPt: "“游泳” significa nadar.",
    falseExplanationPrefixPt: "“游泳” significa nadar, mas a imagem mostra outra atividade.",
    keyVocab: [{ hanzi: "游泳", pinyin: "yóuyǒng", meaningPt: "nadar", hskLevel: 1 }],
  },
  {
    id: "rtf-15",
    promptHanzi: "饺子",
    promptPinyin: "jiǎozi",
    promptTranslationPt: "guioza / jiaozi",
    trueImageId: "eating-dumplings",
    falseImageIds: ["eating-noodles", "eating-rice", "birthday-cake"],
    trueExplanationPt: "“饺子” são os guiozas chineses mostrados no prato.",
    falseExplanationPrefixPt: "“饺子” significa guioza, mas a imagem mostra outra comida.",
    keyVocab: [{ hanzi: "饺子", pinyin: "jiǎozi", meaningPt: "guioza", hskLevel: 1 }],
  },
  {
    id: "rtf-16",
    promptHanzi: "下雪了",
    promptPinyin: "xiàxuě le",
    promptTranslationPt: "está nevando / nevou",
    trueImageId: "snowing-winter",
    falseImageIds: ["sunny-beach", "raining-umbrella", "swimming-pool"],
    trueExplanationPt: "“下雪了” significa que está nevando.",
    falseExplanationPrefixPt: "“下雪了” significa nevando, o que não combina com a cena exibida.",
    keyVocab: [{ hanzi: "下雪", pinyin: "xiàxuě", meaningPt: "nevar", hskLevel: 1 }],
  },
  {
    id: "rtf-17",
    promptHanzi: "生日快乐",
    promptPinyin: "shēngrì kuàilè",
    promptTranslationPt: "feliz aniversário",
    trueImageId: "birthday-cake",
    falseImageIds: ["eating-dumplings", "drinking-milk", "three-apples"],
    trueExplanationPt: "“生日快乐” (feliz aniversário) combina com o bolo de aniversário com velas.",
    falseExplanationPrefixPt: "“生日快乐” refere-se a aniversário, diferente da imagem exibida.",
    keyVocab: [
      { hanzi: "生日", pinyin: "shēngrì", meaningPt: "aniversário", hskLevel: 1 },
      { hanzi: "快乐", pinyin: "kuàilè", meaningPt: "feliz / alegre", hskLevel: 1 },
    ],
  },
  {
    id: "rtf-18",
    promptHanzi: "唱歌",
    promptPinyin: "chànggē",
    promptTranslationPt: "cantar",
    trueImageId: "singing-song",
    falseImageIds: ["listening-music", "reading-newspaper", "calling-phone"],
    trueExplanationPt: "“唱歌” significa cantar.",
    falseExplanationPrefixPt: "“唱歌” significa cantar, mas a imagem mostra outra atividade.",
    keyVocab: [{ hanzi: "唱歌", pinyin: "chànggē", meaningPt: "cantar", hskLevel: 1 }],
  },
  {
    id: "rtf-19",
    promptHanzi: "打篮球",
    promptPinyin: "dǎ lánqiú",
    promptTranslationPt: "jogar basquete",
    trueImageId: "playing-basketball",
    falseImageIds: ["playing-football", "running-park", "swimming-pool"],
    trueExplanationPt: "“打篮球” significa jogar basquete.",
    falseExplanationPrefixPt: "“打篮球” significa jogar basquete, diferente do que aparece na imagem.",
    keyVocab: [{ hanzi: "打篮球", pinyin: "dǎ lánqiú", meaningPt: "jogar basquete", hskLevel: 1 }],
  },
  {
    id: "rtf-20",
    promptHanzi: "一杯牛奶",
    promptPinyin: "yì bēi niúnǎi",
    promptTranslationPt: "um copo de leite",
    trueImageId: "drinking-milk",
    falseImageIds: ["hot-coffee", "drinking-tea", "drinking-water"],
    trueExplanationPt: "“一杯牛奶” significa um copo de leite.",
    falseExplanationPrefixPt: "“一杯牛奶” significa um copo de leite, mas a imagem mostra outra bebida.",
    keyVocab: [{ hanzi: "牛奶", pinyin: "niúnǎi", meaningPt: "leite", hskLevel: 1 }],
  },
];

// ============================================================================
// POOL 6 — LEITURA PARTE 2 (Frase escrita + 5 imagens compartilhadas) · 10 itens
// ============================================================================
export const BANK_READING_MATCH_IMG: BankReadingMatchImgItem[] = [
  {
    id: "rmi-01",
    imageId: "eating-noodles",
    promptHanzi: "中午我想吃一碗面条。",
    promptPinyin: "Zhōngwǔ wǒ xiǎng chī yì wǎn miàntiáo.",
    promptTranslationPt: "No almoço eu quero comer uma tigela de macarrão.",
    explanationPt: "“面条” significa macarrão.",
    keyVocab: [{ hanzi: "面条", pinyin: "miàntiáo", meaningPt: "macarrão", hskLevel: 1 }],
  },
  {
    id: "rmi-02",
    imageId: "library-books",
    promptHanzi: "周末我喜欢去图书馆看书。",
    promptPinyin: "Zhōumò wǒ xǐhuan qù túshūguǎn kànshū.",
    promptTranslationPt: "No fim de semana gosto de ir à biblioteca ler livros.",
    explanationPt: "“图书馆” significa biblioteca.",
    keyVocab: [{ hanzi: "图书馆", pinyin: "túshūguǎn", meaningPt: "biblioteca", hskLevel: 1 }],
  },
  {
    id: "rmi-03",
    imageId: "student-backpack",
    promptHanzi: "早上七点半，弟弟去上学。",
    promptPinyin: "Zǎoshang qī diǎn bàn, dìdi qù shàngxué.",
    promptTranslationPt: "Às sete e meia da manhã, o irmão mais novo vai para a escola.",
    explanationPt: "“去上学” significa ir à escola.",
    keyVocab: [{ hanzi: "上学", pinyin: "shàngxué", meaningPt: "ir à escola", hskLevel: 1 }],
  },
  {
    id: "rmi-04",
    imageId: "listening-music",
    promptHanzi: "休息的时候，她爱听音乐。",
    promptPinyin: "Xiūxi de shíhou, tā ài tīng yīnyuè.",
    promptTranslationPt: "Quando descansa, ela adora ouvir música.",
    explanationPt: "“听音乐” significa ouvir música.",
    keyVocab: [
      { hanzi: "休息", pinyin: "xiūxi", meaningPt: "descansar", hskLevel: 1 },
      { hanzi: "音乐", pinyin: "yīnyuè", meaningPt: "música", hskLevel: 1 },
    ],
  },
  {
    id: "rmi-05",
    imageId: "hotel-room",
    promptHanzi: "这个宾馆的房间很大，也很干净。",
    promptPinyin: "Zhège bīnguǎn de fángjiān hěn dà, yě hěn gānjìng.",
    promptTranslationPt: "O quarto deste hotel é grande e muito limpo.",
    explanationPt: "“宾馆的房间” significa quarto de hotel.",
    keyVocab: [{ hanzi: "干净", pinyin: "gānjìng", meaningPt: "limpo", hskLevel: 1 }],
  },
  {
    id: "rmi-06",
    imageId: "drinking-tea",
    promptHanzi: "爷爷每天下午都喜欢喝热茶。",
    promptPinyin: "Yéye měitiān xiàwǔ dōu xǐhuan hē rè chá.",
    promptTranslationPt: "O avô gosta de tomar chá quente todas as tardes.",
    explanationPt: "“喝热茶” significa beber chá quente.",
    keyVocab: [{ hanzi: "茶", pinyin: "chá", meaningPt: "chá", hskLevel: 1 }],
  },
  {
    id: "rmi-07",
    imageId: "raining-umbrella",
    promptHanzi: "外面下雨了，你带伞了吗？",
    promptPinyin: "Wàimian xiàyǔ le, nǐ dài sǎn le ma?",
    promptTranslationPt: "Está chovendo lá fora, você levou guarda-chuva?",
    explanationPt: "“外面下雨了” significa que está chovendo lá fora.",
    keyVocab: [{ hanzi: "外面", pinyin: "wàimian", meaningPt: "lá fora", hskLevel: 1 }],
  },
  {
    id: "rmi-08",
    imageId: "cooking-kitchen",
    promptHanzi: "妈妈正在厨房里给我们做饭。",
    promptPinyin: "Māma zhèngzài chúfáng lǐ gěi wǒmen zuòfàn.",
    promptTranslationPt: "A mamãe está cozinhando para nós na cozinha.",
    explanationPt: "“做饭” significa cozinhar.",
    keyVocab: [{ hanzi: "做饭", pinyin: "zuòfàn", meaningPt: "cozinhar", hskLevel: 1 }],
  },
  {
    id: "rmi-09",
    imageId: "working-computer",
    promptHanzi: "哥哥每天用电脑工作八个小时。",
    promptPinyin: "Gēge měitiān yòng diànnǎo gōngzuò bā gè xiǎoshí.",
    promptTranslationPt: "Meu irmão mais velho trabalha oito horas por dia no computador.",
    explanationPt: "“用电脑工作” significa trabalhar no computador.",
    keyVocab: [{ hanzi: "小时", pinyin: "xiǎoshí", meaningPt: "hora (duração)", hskLevel: 1 }],
  },
  {
    id: "rmi-10",
    imageId: "buying-fruit",
    promptHanzi: "下午我去商店买了一些新鲜的水果。",
    promptPinyin: "Xiàwǔ wǒ qù shāngdiàn mǎi le yìxiē xīnxiān de shuǐguǒ.",
    promptTranslationPt: "À tarde fui à loja comprar algumas frutas frescas.",
    explanationPt: "“买水果” significa comprar frutas.",
    keyVocab: [{ hanzi: "水果", pinyin: "shuǐguǒ", meaningPt: "fruta", hskLevel: 1 }],
  },
  {
    id: "rmi-11",
    imageId: "taking-bus",
    promptHanzi: "他每天早上坐公共汽车去上班。",
    promptPinyin: "Tā měitiān zǎoshang zuò gōnggòng qìchē qù shàngbān.",
    promptTranslationPt: "Ele vai trabalhar de ônibus todas as manhãs.",
    explanationPt: "“坐公共汽车” significa pegar ônibus.",
    keyVocab: [{ hanzi: "公共汽车", pinyin: "gōnggòng qìchē", meaningPt: "ônibus", hskLevel: 1 }],
  },
  {
    id: "rmi-12",
    imageId: "airport-luggage",
    promptHanzi: "我们提前两个小时到了机场。",
    promptPinyin: "Wǒmen tíqián liǎng gè xiǎoshí dào le jīchǎng.",
    promptTranslationPt: "Chegamos ao aeroporto duas horas antes.",
    explanationPt: "“机场” significa aeroporto.",
    keyVocab: [{ hanzi: "机场", pinyin: "jīchǎng", meaningPt: "aeroporto", hskLevel: 1 }],
  },
  {
    id: "rmi-13",
    imageId: "running-park",
    promptHanzi: "为了身体健康，他每天都跑步。",
    promptPinyin: "Wèile shēntǐ jiànkāng, tā měitiān dōu pǎobù.",
    promptTranslationPt: "Para manter a saúde, ele corre todos os dias.",
    explanationPt: "“跑步” significa correr.",
    keyVocab: [
      { hanzi: "身体", pinyin: "shēntǐ", meaningPt: "corpo / saúde", hskLevel: 1 },
      { hanzi: "跑步", pinyin: "pǎobù", meaningPt: "correr", hskLevel: 1 },
    ],
  },
  {
    id: "rmi-14",
    imageId: "reading-newspaper",
    promptHanzi: "爷爷坐在椅子上看今天的报纸。",
    promptPinyin: "Yéye zuò zài yǐzi shàng kàn jīntiān de bàozhǐ.",
    promptTranslationPt: "O avô está sentado na poltrona lendo o jornal de hoje.",
    explanationPt: "“看报纸” significa ler jornal.",
    keyVocab: [{ hanzi: "报纸", pinyin: "bàozhǐ", meaningPt: "jornal", hskLevel: 1 }],
  },
  {
    id: "rmi-15",
    imageId: "washing-hands",
    promptHanzi: "外面回来以后，一定要先洗手。",
    promptPinyin: "Wàimian huílái yǐhòu, yídìng yào xiān xǐshǒu.",
    promptTranslationPt: "Depois de voltar da rua, é preciso lavar as mãos primeiro.",
    explanationPt: "“洗手” significa lavar as mãos.",
    keyVocab: [
      { hanzi: "回来", pinyin: "huílái", meaningPt: "voltar", hskLevel: 1 },
      { hanzi: "洗", pinyin: "xǐ", meaningPt: "lavar", hskLevel: 1 },
    ],
  },
  {
    id: "rmi-16",
    imageId: "giving-gift",
    promptHanzi: "朋友送给我一份漂亮的礼物。",
    promptPinyin: "Péngyou sònggěi wǒ yí fèn piàoliang de lǐwù.",
    promptTranslationPt: "Meu amigo me deu um lindo presente.",
    explanationPt: "“漂亮的礼物” significa um lindo presente.",
    keyVocab: [
      { hanzi: "漂亮", pinyin: "piàoliang", meaningPt: "bonito / lindo", hskLevel: 1 },
      { hanzi: "礼物", pinyin: "lǐwù", meaningPt: "presente", hskLevel: 1 },
    ],
  },
  {
    id: "rmi-17",
    imageId: "taking-photo",
    promptHanzi: "去旅游的时候，她喜欢用相机照相。",
    promptPinyin: "Qù lǚyóu de shíhou, tā xǐhuan yòng xiàngjī zhàoxiàng.",
    promptTranslationPt: "Quando viaja, ela gosta de tirar fotos com a câmera.",
    explanationPt: "“照相” significa tirar foto.",
    keyVocab: [{ hanzi: "照相", pinyin: "zhàoxiàng", meaningPt: "tirar foto", hskLevel: 1 }],
  },
  {
    id: "rmi-18",
    imageId: "opening-door",
    promptHanzi: "欢迎来我家，请进！",
    promptPinyin: "Huānyíng lái wǒ jiā, qǐng jìn!",
    promptTranslationPt: "Bem-vindo à minha casa, por favor entre!",
    explanationPt: "“欢迎” (bem-vindo) e “请进” (por favor entre) combinam com a cena abrindo a porta.",
    keyVocab: [
      { hanzi: "欢迎", pinyin: "huānyíng", meaningPt: "bem-vindo", hskLevel: 1 },
      { hanzi: "进", pinyin: "jìn", meaningPt: "entrar", hskLevel: 1 },
    ],
  },
];

// ============================================================================
// POOL 7 — LEITURA PARTE 3 (Parear pergunta e resposta) · 10 pares sem ambiguidade
// ============================================================================
export const BANK_READING_DIALOGUE: BankReadingDialoguePair[] = [
  {
    id: "rdl-01",
    topicGroup: "time",
    promptHanzi: "请问，现在几点了？",
    promptPinyin: "Qǐngwèn, xiànzài jǐ diǎn le?",
    promptTranslationPt: "Com licença, que horas são agora?",
    replyHanzi: "现在九点半。",
    replyPinyin: "Xiànzài jiǔ diǎn bàn.",
    replyTranslationPt: "Agora são nove e meia.",
    explanationPt: "“现在几点了？” pergunta as horas → resposta com horário (“九点半”).",
    keyVocab: [{ hanzi: "几点", pinyin: "jǐ diǎn", meaningPt: "que horas", hskLevel: 1 }],
  },
  {
    id: "rdl-02",
    topicGroup: "thanks",
    promptHanzi: "谢谢你帮我买书！",
    promptPinyin: "Xièxie nǐ bāng wǒ mǎi shū!",
    promptTranslationPt: "Obrigado por me ajudar a comprar o livro!",
    replyHanzi: "不用谢。",
    replyPinyin: "Bú yòng xiè.",
    replyTranslationPt: "De nada.",
    explanationPt: "A resposta padrão para “谢谢” (obrigado) é “不用谢” (de nada).",
    keyVocab: [{ hanzi: "谢谢", pinyin: "xièxie", meaningPt: "obrigado", hskLevel: 1 }],
  },
  {
    id: "rdl-03",
    topicGroup: "price",
    promptHanzi: "这个杯子多少钱？",
    promptPinyin: "Zhège bēizi duōshao qián?",
    promptTranslationPt: "Quanto custa este copo?",
    replyHanzi: "二十块钱。",
    replyPinyin: "Èrshí kuài qián.",
    replyTranslationPt: "Vinte yuans.",
    explanationPt: "“多少钱” pergunta o preço → resposta em dinheiro (“二十块钱”).",
    keyVocab: [{ hanzi: "多少钱", pinyin: "duōshao qián", meaningPt: "quanto custa", hskLevel: 1 }],
  },
  {
    id: "rdl-04",
    topicGroup: "nationality",
    promptHanzi: "你是哪国人？",
    promptPinyin: "Nǐ shì nǎ guó rén?",
    promptTranslationPt: "De que país você é?",
    replyHanzi: "我是巴西人。",
    replyPinyin: "Wǒ shì Bāxīrén.",
    replyTranslationPt: "Eu sou brasileiro(a).",
    explanationPt: "“哪国人” pergunta a nacionalidade → “我是巴西人”.",
    keyVocab: [{ hanzi: "哪", pinyin: "nǎ", meaningPt: "qual", hskLevel: 1 }],
  },
  {
    id: "rdl-05",
    topicGroup: "location",
    promptHanzi: "你知道你弟弟在哪儿吗？",
    promptPinyin: "Nǐ zhīdào nǐ dìdi zài nǎr ma?",
    promptTranslationPt: "Você sabe onde está seu irmão mais novo?",
    replyHanzi: "他在房间里学习呢。",
    replyPinyin: "Tā zài fángjiān lǐ xuéxí ne.",
    replyTranslationPt: "Ele está estudando no quarto.",
    explanationPt: "“在哪儿” pergunta localização → “他在房间里学习呢”.",
    keyVocab: [{ hanzi: "哪儿", pinyin: "nǎr", meaningPt: "onde", hskLevel: 1 }],
  },
  {
    id: "rdl-06",
    topicGroup: "apology",
    promptHanzi: "对不起，我来晚了。",
    promptPinyin: "Duìbuqǐ, wǒ lái wǎn le.",
    promptTranslationPt: "Desculpe, eu cheguei atrasado.",
    replyHanzi: "没关系，请坐。",
    replyPinyin: "Méi guānxi, qǐng zuò.",
    replyTranslationPt: "Sem problemas, por favor sente-se.",
    explanationPt: "A resposta padrão para “对不起” (desculpe) é “没关系” (tudo bem).",
    keyVocab: [{ hanzi: "没关系", pinyin: "méi guānxi", meaningPt: "sem problemas", hskLevel: 1 }],
  },
  {
    id: "rdl-07",
    topicGroup: "name",
    promptHanzi: "请问，你叫什么名字？",
    promptPinyin: "Qǐngwèn, nǐ jiào shénme míngzi?",
    promptTranslationPt: "Com licença, qual é o seu nome?",
    replyHanzi: "我叫林明。",
    replyPinyin: "Wǒ jiào Lín Míng.",
    replyTranslationPt: "Eu me chamo Lin Ming.",
    explanationPt: "“叫什么名字” pergunta o nome → “我叫林明”.",
    keyVocab: [{ hanzi: "名字", pinyin: "míngzi", meaningPt: "nome", hskLevel: 1 }],
  },
  {
    id: "rdl-08",
    topicGroup: "weather",
    promptHanzi: "明天的天气怎么样？",
    promptPinyin: "Míngtiān de tiānqì zěnmeyàng?",
    promptTranslationPt: "Como vai estar o tempo amanhã?",
    replyHanzi: "明天不冷，也不会下雨。",
    replyPinyin: "Míngtiān bù lěng, yě bú huì xiàyǔ.",
    replyTranslationPt: "Amanhã não faz frio e também não vai chover.",
    explanationPt: "A pergunta sobre o tempo (“天气怎么样”) combina com a previsão climática.",
    keyVocab: [{ hanzi: "天气", pinyin: "tiānqì", meaningPt: "tempo / clima", hskLevel: 1 }],
  },
  {
    id: "rdl-09",
    topicGroup: "age",
    promptHanzi: "你女儿今年多大了？",
    promptPinyin: "Nǐ nǚ'ér jīnnián duō dà le?",
    promptTranslationPt: "Quantos anos sua filha tem este ano?",
    replyHanzi: "她今年八岁了。",
    replyPinyin: "Tā jīnnián bā suì le.",
    replyTranslationPt: "Ela tem oito anos este ano.",
    explanationPt: "“多大了” pergunta a idade → resposta com “岁” (anos de idade).",
    keyVocab: [{ hanzi: "岁", pinyin: "suì", meaningPt: "anos de idade", hskLevel: 1 }],
  },
  {
    id: "rdl-10",
    topicGroup: "transport",
    promptHanzi: "你明天怎么去机场？",
    promptPinyin: "Nǐ míngtiān zěnme qù jīchǎng?",
    promptTranslationPt: "Como você vai para o aeroporto amanhã?",
    replyHanzi: "我坐出租车去。",
    replyPinyin: "Wǒ zuò chūzūchē qù.",
    replyTranslationPt: "Eu vou de táxi.",
    explanationPt: "“怎么去” pergunta o meio de transporte → “坐出租车去” (de táxi).",
    keyVocab: [{ hanzi: "怎么", pinyin: "zěnme", meaningPt: "como", hskLevel: 1 }],
  },
  {
    id: "rdl-11",
    topicGroup: "language_skill",
    promptHanzi: "你会说汉语吗？",
    promptPinyin: "Nǐ huì shuō Hànyǔ ma?",
    promptTranslationPt: "Você sabe falar mandarim?",
    replyHanzi: "会说一点儿，正在学习呢。",
    replyPinyin: "Huì shuō yìdiǎnr, zhèngzài xuéxí ne.",
    replyTranslationPt: "Sei falar um pouco, estou estudando.",
    explanationPt: "Pergunta de habilidade com “会” → resposta “会说一点儿” (sei falar um pouco).",
    keyVocab: [{ hanzi: "说", pinyin: "shuō", meaningPt: "falar", hskLevel: 1 }],
  },
  {
    id: "rdl-12",
    topicGroup: "date",
    promptHanzi: "今天是几月几号？",
    promptPinyin: "Jīntiān shì jǐ yuè jǐ hào?",
    promptTranslationPt: "Que dia e mês é hoje?",
    replyHanzi: "今天是十月十五号。",
    replyPinyin: "Jīntiān shì shíyuè shíwǔ hào.",
    replyTranslationPt: "Hoje é 15 de outubro.",
    explanationPt: "“几月几号” pergunta a data → resposta com mês e dia (“十月十五号”).",
    keyVocab: [{ hanzi: "月", pinyin: "yuè", meaningPt: "mês", hskLevel: 1 }],
  },
  {
    id: "rdl-13",
    topicGroup: "family_count",
    promptHanzi: "你家有几口人？",
    promptPinyin: "Nǐ jiā yǒu jǐ kǒu rén?",
    promptTranslationPt: "Quantas pessoas há na sua família?",
    replyHanzi: "我家有四口人：爸爸、妈妈、姐姐和我。",
    replyPinyin: "Wǒ jiā yǒu sì kǒu rén: bàba, māma, jiějie hé wǒ.",
    replyTranslationPt: "Minha família tem 4 pessoas: pai, mãe, irmã mais velha e eu.",
    explanationPt: "“几口人” pergunta o número de pessoas na família.",
    keyVocab: [{ hanzi: "口", pinyin: "kǒu", meaningPt: "classificador para membros da família / boca", hskLevel: 1 }],
  },
  {
    id: "rdl-14",
    topicGroup: "health",
    promptHanzi: "你的身体好一点儿了吗？",
    promptPinyin: "Nǐ de shēntǐ hǎo yìdiǎnr le ma?",
    promptTranslationPt: "Sua saúde melhorou um pouco?",
    replyHanzi: "好多了，谢谢关心！",
    replyPinyin: "Hǎo duō le, xièxie guānxīn!",
    replyTranslationPt: "Bem melhor, obrigado pela preocupação!",
    explanationPt: "Pergunta sobre recuperação de saúde (“身体好一点儿了吗”) → “好多了” (bem melhor).",
    keyVocab: [{ hanzi: "身体", pinyin: "shēntǐ", meaningPt: "corpo / saúde", hskLevel: 1 }],
  },
  {
    id: "rdl-15",
    topicGroup: "farewell",
    promptHanzi: "时间不早了，我先回去了，再见！",
    promptPinyin: "Shíjiān bù zǎo le, wǒ xiān huíqù le, zàijiàn!",
    promptTranslationPt: "Já está tarde, vou indo embora, tchau!",
    replyHanzi: "路上小心，明天见！",
    replyPinyin: "Lùshang xiǎoxīn, míngtiān jiàn!",
    replyTranslationPt: "Cuidado no caminho, até amanhã!",
    explanationPt: "Despedida (“再见”) combina com “明天见” (até amanhã).",
    keyVocab: [{ hanzi: "再见", pinyin: "zàijiàn", meaningPt: "tchau / até logo", hskLevel: 1 }],
  },
  {
    id: "rdl-16",
    topicGroup: "drink_offer",
    promptHanzi: "你想喝点儿什么？",
    promptPinyin: "Nǐ xiǎng hē diǎnr shénme?",
    promptTranslationPt: "O que você gostaria de beber?",
    replyHanzi: "给我一杯热茶就可以了。",
    replyPinyin: "Gěi wǒ yì bēi rè chá jiù kěyǐ le.",
    replyTranslationPt: "Uma xícara de chá quente está ótimo para mim.",
    explanationPt: "Oferta de bebida (“喝点儿什么”) → pedido de chá quente (“一杯热茶”).",
    keyVocab: [{ hanzi: "茶", pinyin: "chá", meaningPt: "chá", hskLevel: 1 }],
  },
  {
    id: "rdl-17",
    topicGroup: "hobby",
    promptHanzi: "周末你常做什么？",
    promptPinyin: "Zhōumò nǐ cháng zuò shénme?",
    promptTranslationPt: "O que você costuma fazer no fim de semana?",
    replyHanzi: "我常去公园跑步或者看电影。",
    replyPinyin: "Wǒ cháng qù gōngyuán pǎobù huòzhě kàn diànyǐng.",
    replyTranslationPt: "Eu costumo ir correr no parque ou ver filmes.",
    explanationPt: "Pergunta sobre rotina de fim de semana (“周末常做什么”).",
    keyVocab: [{ hanzi: "或者", pinyin: "huòzhě", meaningPt: "ou (em afirmações)", hskLevel: 1 }],
  },
  {
    id: "rdl-18",
    topicGroup: "permission",
    promptHanzi: "请问，我可以坐在这里吗？",
    promptPinyin: "Qǐngwèn, wǒ kěyǐ zuò zài zhèlǐ ma?",
    promptTranslationPt: "Com licença, posso me sentar aqui?",
    replyHanzi: "当然可以，这里没有人。",
    replyPinyin: "Dāngrán kěyǐ, zhèlǐ méiyǒu rén.",
    replyTranslationPt: "Claro que pode, não tem ninguém aqui.",
    explanationPt: "Pedido de permissão com “可以…吗” → “当然可以” (claro que pode).",
    keyVocab: [{ hanzi: "当然", pinyin: "dāngrán", meaningPt: "claro / certamente", hskLevel: 1 }],
  },
  {
    id: "rdl-19",
    topicGroup: "phone_number",
    promptHanzi: "你的手机号码是多少？",
    promptPinyin: "Nǐ de shǒujī hàomǎ shì duōshao?",
    promptTranslationPt: "Qual é o seu número de celular?",
    replyHanzi: "我写在这张纸上给你吧。",
    replyPinyin: "Wǒ xiě zài zhè zhāng zhǐ shàng gěi nǐ ba.",
    replyTranslationPt: "Vou escrever neste papel para você.",
    explanationPt: "Pergunta sobre número de celular (“手机号码”) → resposta oferecendo anotar no papel.",
    keyVocab: [{ hanzi: "号码", pinyin: "hàomǎ", meaningPt: "número (telefone/conta)", hskLevel: 1 }],
  },
];

// ============================================================================
// POOL 8 — LEITURA PARTE 4 (Lacunas + banco de palavras) · 10 itens com slotGroup único
// ============================================================================
export const BANK_READING_FILL_BLANK: BankReadingFillBlankItem[] = [
  {
    id: "rfb-01",
    slotGroup: "know_person",
    wordHanzi: "认识",
    wordPinyin: "rènshi",
    wordTranslationPt: "conhecer",
    promptHanzi: "很高兴（  ）你！",
    promptPinyin: "Hěn gāoxìng (  ) nǐ!",
    promptTranslationPt: "Muito prazer em conhecer você!",
    explanationPt: "Expressão fixa: “很高兴认识你” (Muito prazer em conhecer você).",
    keyVocab: [{ hanzi: "认识", pinyin: "rènshi", meaningPt: "conhecer", hskLevel: 1 }],
  },
  {
    id: "rfb-02",
    slotGroup: "weather_noun",
    wordHanzi: "天气",
    wordPinyin: "tiānqì",
    wordTranslationPt: "clima / tempo",
    promptHanzi: "今天的（  ）很好，不冷也不热。",
    promptPinyin: "Jīntiān de (  ) hěn hǎo, bù lěng yě bú rè.",
    promptTranslationPt: "O tempo de hoje está muito bom, nem frio nem quente.",
    explanationPt: "“不冷也不热” (nem frio nem quente) refere-se a “天气” (tempo/clima).",
    keyVocab: [{ hanzi: "天气", pinyin: "tiānqì", meaningPt: "clima / tempo", hskLevel: 1 }],
  },
  {
    id: "rfb-03",
    slotGroup: "drink_verb",
    wordHanzi: "喝",
    wordPinyin: "hē",
    wordTranslationPt: "beber",
    promptHanzi: "女：请问，你想（  ）点儿什么？",
    promptPinyin: "Nǚ: Qǐngwèn, nǐ xiǎng (  ) diǎnr shénme?",
    secondLineHanzi: "男：我想来一杯热茶，谢谢。",
    secondLinePinyin: "Nán: Wǒ xiǎng lái yì bēi rè chá, xièxie.",
    promptTranslationPt: "Mulher: O que gostaria de beber? / Homem: Quero uma xícara de chá quente.",
    explanationPt: "Como a resposta é “一杯热茶” (chá quente), o verbo é “喝” (beber).",
    keyVocab: [{ hanzi: "喝", pinyin: "hē", meaningPt: "beber", hskLevel: 1 }],
  },
  {
    id: "rfb-04",
    slotGroup: "like_verb",
    wordHanzi: "喜欢",
    wordPinyin: "xǐhuan",
    wordTranslationPt: "gostar",
    promptHanzi: "我非常（  ）吃中国菜。",
    promptPinyin: "Wǒ fēicháng (  ) chī Zhōngguó cài.",
    promptTranslationPt: "Eu gosto muito de comer comida chinesa.",
    explanationPt: "Após “非常” (muito) e antes de “吃” (comer), usa-se “喜欢” (gostar).",
    keyVocab: [{ hanzi: "喜欢", pinyin: "xǐhuan", meaningPt: "gostar", hskLevel: 1 }],
  },
  {
    id: "rfb-05",
    slotGroup: "week_noun",
    wordHanzi: "星期",
    wordPinyin: "xīngqī",
    wordTranslationPt: "semana",
    promptHanzi: "女：你什么时候去上海？",
    promptPinyin: "Nǚ: Nǐ shénme shíhou qù Shànghǎi?",
    secondLineHanzi: "男：下个（  ）三去。",
    secondLinePinyin: "Nán: Xià gè (  ) sān qù.",
    promptTranslationPt: "Mulher: Quando você vai para Xangai? / Homem: Na próxima quarta-feira.",
    explanationPt: "“下个星期三” significa na próxima quarta-feira.",
    keyVocab: [{ hanzi: "星期", pinyin: "xīngqī", meaningPt: "semana", hskLevel: 1 }],
  },
  {
    id: "rfb-06",
    slotGroup: "can_skill",
    wordHanzi: "会",
    wordPinyin: "huì",
    wordTranslationPt: "saber (fazer algo)",
    promptHanzi: "我妈妈很（  ）做中国菜。",
    promptPinyin: "Wǒ māma hěn (  ) zuò Zhōngguó cài.",
    promptTranslationPt: "Minha mãe sabe cozinhar comida chinesa muito bem.",
    explanationPt: "“会” indica habilidade aprendida (saber cozinhar).",
    keyVocab: [{ hanzi: "会", pinyin: "huì", meaningPt: "saber fazer", hskLevel: 1 }],
  },
  {
    id: "rfb-07",
    slotGroup: "price_word",
    wordHanzi: "多少",
    wordPinyin: "duōshao",
    wordTranslationPt: "quanto",
    promptHanzi: "请问，这些苹果一共（  ）钱？",
    promptPinyin: "Qǐngwèn, zhèxiē píngguǒ yígòng (  ) qián?",
    promptTranslationPt: "Com licença, quanto custam todas essas maçãs juntas?",
    explanationPt: "“多少钱” é a estrutura padrão para perguntar o preço.",
    keyVocab: [{ hanzi: "多少", pinyin: "duōshao", meaningPt: "quanto / quantos", hskLevel: 1 }],
  },
  {
    id: "rfb-08",
    slotGroup: "hospital_place",
    wordHanzi: "医院",
    wordPinyin: "yīyuàn",
    wordTranslationPt: "hospital",
    promptHanzi: "他身体不舒服，去（  ）看医生了。",
    promptPinyin: "Tā shēntǐ bù shūfu, qù (  ) kàn yīshēng le.",
    promptTranslationPt: "Ele não está se sentindo bem, foi ao hospital ver o médico.",
    explanationPt: "“看医生” (ver o médico) combina com o local “医院” (hospital).",
    keyVocab: [{ hanzi: "医院", pinyin: "yīyuàn", meaningPt: "hospital", hskLevel: 1 }],
  },
  {
    id: "rfb-09",
    slotGroup: "time_when",
    wordHanzi: "时候",
    wordPinyin: "shíhou",
    wordTranslationPt: "momento / quando",
    promptHanzi: "你什么（  ）回北京？",
    promptPinyin: "Nǐ shénme (  ) huí Běijīng?",
    promptTranslationPt: "Quando você volta para Pequim?",
    explanationPt: "“什么时候” é a expressão interrogativa para “quando”.",
    keyVocab: [{ hanzi: "时候", pinyin: "shíhou", meaningPt: "momento / hora", hskLevel: 1 }],
  },
  {
    id: "rfb-10",
    slotGroup: "name_noun",
    wordHanzi: "名字",
    wordPinyin: "míngzi",
    wordTranslationPt: "nome",
    promptHanzi: "请问，这位老师叫什么（  ）？",
    promptPinyin: "Qǐngwèn, zhè wèi lǎoshī jiào shénme (  )?",
    promptTranslationPt: "Com licença, qual é o nome deste professor?",
    explanationPt: "“叫什么名字” é a pergunta padrão para saber o nome de alguém.",
    keyVocab: [{ hanzi: "名字", pinyin: "míngzi", meaningPt: "nome", hskLevel: 1 }],
  },
  {
    id: "rfb-11",
    slotGroup: "already_adv",
    wordHanzi: "已经",
    wordPinyin: "yǐjīng",
    wordTranslationPt: "já",
    promptHanzi: "现在（  ）晚上十一点了，快睡觉吧。",
    promptPinyin: "Xiànzài (  ) wǎnshang shíyī diǎn le, kuài shuìjiào ba.",
    promptTranslationPt: "Agora já são onze da noite, vá dormir logo.",
    explanationPt: "“已经…了” expressa que algo já aconteceu ou já chegou a um ponto.",
    keyVocab: [{ hanzi: "已经", pinyin: "yǐjīng", meaningPt: "já", hskLevel: 1 }],
  },
  {
    id: "rfb-12",
    slotGroup: "classifier_book",
    wordHanzi: "本",
    wordPinyin: "běn",
    wordTranslationPt: "classificador de livros",
    promptHanzi: "我在图书馆借了两（  ）汉语书。",
    promptPinyin: "Wǒ zài túshūguǎn jiè le liǎng (  ) Hànyǔ shū.",
    promptTranslationPt: "Eu peguei emprestados dois livros de mandarim na biblioteca.",
    explanationPt: "O classificador oficial para livros (“书”) é “本”.",
    keyVocab: [{ hanzi: "本", pinyin: "běn", meaningPt: "classificador para livros", hskLevel: 1 }],
  },
  {
    id: "rfb-13",
    slotGroup: "because_conj",
    wordHanzi: "因为",
    wordPinyin: "yīnwèi",
    wordTranslationPt: "porque",
    promptHanzi: "（  ）下雨了，所以我们没有去公园。",
    promptPinyin: "(  ) xiàyǔ le, suǒyǐ wǒmen méiyǒu qù gōngyuán.",
    promptTranslationPt: "Porque choveu, nós não fomos ao parque.",
    explanationPt: "O par correlativo clássico é “因为…，所以…” (porque..., então...).",
    keyVocab: [{ hanzi: "因为", pinyin: "yīnwèi", meaningPt: "porque", hskLevel: 1 }],
  },
  {
    id: "rfb-14",
    slotGroup: "compare_prep",
    wordHanzi: "比",
    wordPinyin: "bǐ",
    wordTranslationPt: "do que (comparação)",
    promptHanzi: "今天的天气（  ）昨天冷多了。",
    promptPinyin: "Jīntiān de tiānqì (  ) zuótiān lěng duō le.",
    promptTranslationPt: "O tempo de hoje está muito mais frio do que ontem.",
    explanationPt: "“A 比 B + adjetivo” é a estrutura comparativa do mandarim.",
    keyVocab: [{ hanzi: "比", pinyin: "bǐ", meaningPt: "do que (comparação)", hskLevel: 1 }],
  },
  {
    id: "rfb-15",
    slotGroup: "together_adv",
    wordHanzi: "一起",
    wordPinyin: "yìqǐ",
    wordTranslationPt: "juntos",
    promptHanzi: "周末我们（  ）去看电影吧！",
    promptPinyin: "Zhōumò wǒmen (  ) qù kàn diànyǐng ba!",
    promptTranslationPt: "Vamos assistir a um filme juntos no fim de semana!",
    explanationPt: "“一起 + verbo” significa fazer algo juntos.",
    keyVocab: [{ hanzi: "一起", pinyin: "yìqǐ", meaningPt: "juntos", hskLevel: 1 }],
  },
  {
    id: "rfb-16",
    slotGroup: "far_adj",
    wordHanzi: "远",
    wordPinyin: "yuǎn",
    wordTranslationPt: "longe",
    promptHanzi: "学校离我家不（  ），走路十分钟就到。",
    promptPinyin: "Xuéxiào lí wǒ jiā bù (  ), zǒulù shí fēnzhōng jiù dào.",
    promptTranslationPt: "A escola não é longe da minha casa, a pé leva dez minutos.",
    explanationPt: "Como leva só 10 minutos a pé, não é longe (“不远”).",
    keyVocab: [{ hanzi: "远", pinyin: "yuǎn", meaningPt: "longe", hskLevel: 1 }],
  },
  {
    id: "rfb-17",
    slotGroup: "prepare_verb",
    wordHanzi: "准备",
    wordPinyin: "zhǔnbèi",
    wordTranslationPt: "preparar-se / planejar",
    promptHanzi: "明年我（  ）去中国旅游。",
    promptPinyin: "Míngnián wǒ (  ) qù Zhōngguó lǚyóu.",
    promptTranslationPt: "No ano que vem eu pretendo / estou me preparando para viajar à China.",
    explanationPt: "“准备 + verbo” indica intenção ou preparação para fazer algo.",
    keyVocab: [{ hanzi: "准备", pinyin: "zhǔnbèi", meaningPt: "preparar-se / planejar", hskLevel: 1 }],
  },
  {
    id: "rfb-18",
    slotGroup: "expensive_adj",
    wordHanzi: "贵",
    wordPinyin: "guì",
    wordTranslationPt: "caro",
    promptHanzi: "这件衣服太（  ）了，我不想买。",
    promptPinyin: "Zhè jiàn yīfu tài (  ) le, wǒ bù xiǎng mǎi.",
    promptTranslationPt: "Esta roupa é cara demais, eu não quero comprar.",
    explanationPt: "“太贵了” (caro demais) explica o motivo de não querer comprar.",
    keyVocab: [{ hanzi: "贵", pinyin: "guì", meaningPt: "caro", hskLevel: 1 }],
  },
  {
    id: "rfb-19",
    slotGroup: "supermarket_place",
    wordHanzi: "超市",
    wordPinyin: "chāoshì",
    wordTranslationPt: "supermercado",
    promptHanzi: "下班以后，我去（  ）买了一些水果和牛奶。",
    promptPinyin: "Xiàbān yǐhòu, wǒ qù (  ) mǎi le yìxiē shuǐguǒ hé niúnǎi.",
    promptTranslationPt: "Depois do trabalho, fui ao supermercado comprar algumas frutas e leite.",
    explanationPt: "O local onde se compram frutas e leite é o supermercado (“超市”).",
    keyVocab: [{ hanzi: "下班", pinyin: "xiàbān", meaningPt: "sair do trabalho", hskLevel: 1 }],
  },
];

