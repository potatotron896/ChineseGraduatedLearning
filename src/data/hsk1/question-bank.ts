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
];

