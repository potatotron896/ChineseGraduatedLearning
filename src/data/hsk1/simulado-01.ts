import type { HskExamDefinition } from "@/types/hsk-exam";

export const HSK1_SIMULADO_01: HskExamDefinition = {
  id: "simulado-01",
  level: 1,
  standard: "3.0",
  titlePt: "Simulado 01 — HSK 1 (3.0)",
  titleZh: "HSK（一级）模拟试卷 01",
  subtitlePt:
    "Prova completa no formato oficial: 20 questões de compreensão auditiva e 20 questões de leitura, baseadas no vocabulário HSK 1 (padrão 3.0).",
  listeningDurationSeconds: 15 * 60, // 15 min
  readingDurationSeconds: 17 * 60, // 17 min
  passingScore: 120,
  maxScore: 200,
  parts: [
    // ==================== LISTENING ====================
    {
      partNumber: 1,
      section: "listening",
      partType: "listening_tf",
      titlePt: "Audição · Parte 1",
      titleZh: "听力 · 第一部分",
      instructionPt:
        "Ouça a frase e observe a imagem. Marque ✓ (Verdadeiro) se a frase corresponder à imagem, ou ✕ (Falso) caso contrário.",
      questionNumbers: [1, 2, 3, 4, 5],
    },
    {
      partNumber: 2,
      section: "listening",
      partType: "listening_img3",
      titlePt: "Audição · Parte 2",
      titleZh: "听力 · 第二部分",
      instructionPt:
        "Ouça a frase e escolha a imagem (A, B ou C) que melhor corresponde ao que foi dito.",
      questionNumbers: [6, 7, 8, 9, 10],
    },
    {
      partNumber: 3,
      section: "listening",
      partType: "listening_match_img",
      titlePt: "Audição · Parte 3",
      titleZh: "听力 · 第三部分",
      instructionPt:
        "Ouça cada diálogo curto entre duas pessoas e associe-o à imagem correspondente (A–F · 1 opção sobra).",
      questionNumbers: [11, 12, 13, 14, 15],
      sharedImages: [
        { label: "A", imageId: "doctor-hospital" },
        { label: "B", imageId: "teacher-classroom" },
        { label: "C", imageId: "buying-fruit" },
        { label: "D", imageId: "working-computer" },
        { label: "E", imageId: "watching-movie" },
        { label: "F", imageId: "supermarket-shopping" },
      ],
    },
    {
      partNumber: 4,
      section: "listening",
      partType: "listening_mcq",
      titlePt: "Audição · Parte 4",
      titleZh: "听力 · 第四部分",
      instructionPt:
        "Ouça a fala e a pergunta em seguida. Escolha a resposta correta (A, B ou C).",
      questionNumbers: [16, 17, 18, 19, 20],
    },

    // ==================== READING ====================
    {
      partNumber: 1,
      section: "reading",
      partType: "reading_tf",
      titlePt: "Leitura · Parte 1",
      titleZh: "阅读 · 第一部分",
      instructionPt:
        "Leia a palavra ou frase e observe a imagem. Marque ✓ (Verdadeiro) se combinarem, ou ✕ (Falso) se não combinarem.",
      questionNumbers: [21, 22, 23, 24, 25],
    },
    {
      partNumber: 2,
      section: "reading",
      partType: "reading_match_img",
      titlePt: "Leitura · Parte 2",
      titleZh: "阅读 · 第二部分",
      instructionPt:
        "Leia cada frase e associe-a à imagem correta (A–F · 1 opção sobra).",
      questionNumbers: [26, 27, 28, 29, 30],
      sharedImages: [
        { label: "A", imageId: "student-backpack" },
        { label: "B", imageId: "listening-music" },
        { label: "C", imageId: "eating-noodles" },
        { label: "D", imageId: "hotel-room" },
        { label: "E", imageId: "library-books" },
        { label: "F", imageId: "swimming-pool" },
      ],
    },
    {
      partNumber: 3,
      section: "reading",
      partType: "reading_match_dialogue",
      titlePt: "Leitura · Parte 3",
      titleZh: "阅读 · 第三部分",
      instructionPt:
        "Leia cada pergunta ou fala e associe-a à resposta mais natural (A–F · 1 opção sobra).",
      questionNumbers: [31, 32, 33, 34, 35],
      sharedTextOptions: [
        {
          label: "A",
          hanzi: "不用谢。",
          pinyin: "Bú yòng xiè.",
          translationPt: "De nada.",
        },
        {
          label: "B",
          hanzi: "我是巴西人。",
          pinyin: "Wǒ shì Bāxīrén.",
          translationPt: "Eu sou brasileiro(a).",
        },
        {
          label: "C",
          hanzi: "现在九点半。",
          pinyin: "Xiànzài jiǔ diǎn bàn.",
          translationPt: "Agora são nove e meia.",
        },
        {
          label: "D",
          hanzi: "二十块钱。",
          pinyin: "Èrshí kuài qián.",
          translationPt: "Vinte yuans.",
        },
        {
          label: "E",
          hanzi: "他在房间里学习呢。",
          pinyin: "Tā zài fángjiān lǐ xuéxí ne.",
          translationPt: "Ele está estudando no quarto.",
        },
        {
          label: "F",
          hanzi: "明天不冷，也不会下雨。",
          pinyin: "Míngtiān bù lěng, yě bú huì xiàyǔ.",
          translationPt: "Amanhã não faz frio e também não vai chover.",
        },
      ],
    },
    {
      partNumber: 4,
      section: "reading",
      partType: "reading_fill_blank",
      titlePt: "Leitura · Parte 4",
      titleZh: "阅读 · 第四部分",
      instructionPt:
        "Escolha a palavra correta no banco (A–F · 1 palavra sobra) para completar a lacuna de cada frase ou diálogo.",
      questionNumbers: [36, 37, 38, 39, 40],
      sharedTextOptions: [
        { label: "A", hanzi: "天气", pinyin: "tiānqì", translationPt: "clima / tempo" },
        { label: "B", hanzi: "认识", pinyin: "rènshi", translationPt: "conhecer" },
        { label: "C", hanzi: "喝", pinyin: "hē", translationPt: "beber" },
        { label: "D", hanzi: "星期", pinyin: "xīngqī", translationPt: "semana / dia da semana" },
        { label: "E", hanzi: "喜欢", pinyin: "xǐhuan", translationPt: "gostar" },
        { label: "F", hanzi: "超市", pinyin: "chāoshì", translationPt: "supermercado" },
      ],
    },
  ],
  questions: [
    // =========================================================================
    // SEÇÃO 1 — AUDIÇÃO · PARTE 1 (Q1–Q5): V/F com imagem
    // =========================================================================
    {
      number: 1,
      section: "listening",
      part: 1,
      partType: "listening_tf",
      imageId: "drinking-tea",
      correctAnswer: "T",
      audioLines: [
        {
          speaker: "F",
          text: "他在喝茶。",
          pinyin: "Tā zài hē chá.",
          translationPt: "Ele está bebendo chá.",
          audioUrl: "/audio/hsk1/simulado-01/q01-1.mp3",
        },
      ],
      explanationPt:
        "A frase diz “他在喝茶” (Ele está bebendo chá), o que corresponde exatamente à imagem da pessoa tomando uma xícara de chá quente.",
      keyVocab: [
        { hanzi: "喝", pinyin: "hē", meaningPt: "beber", hskLevel: 1 },
        { hanzi: "茶", pinyin: "chá", meaningPt: "chá", hskLevel: 1 },
      ],
    },
    {
      number: 2,
      section: "listening",
      part: 1,
      partType: "listening_tf",
      imageId: "reading-book",
      correctAnswer: "F",
      audioLines: [
        {
          speaker: "M",
          text: "她在做饭。",
          pinyin: "Tā zài zuòfàn.",
          translationPt: "Ela está cozinhando.",
          audioUrl: "/audio/hsk1/simulado-01/q02-1.mp3",
        },
      ],
      explanationPt:
        "O áudio diz “做饭” (cozinhar), mas a imagem mostra uma pessoa lendo um livro (看书). Portanto, a afirmação é falsa.",
      keyVocab: [
        { hanzi: "做饭", pinyin: "zuòfàn", meaningPt: "cozinhar", hskLevel: 1 },
        { hanzi: "看书", pinyin: "kànshū", meaningPt: "ler livro", hskLevel: 1 },
      ],
    },
    {
      number: 3,
      section: "listening",
      part: 1,
      partType: "listening_tf",
      imageId: "sleeping-bed",
      correctAnswer: "T",
      audioLines: [
        {
          speaker: "F",
          text: "晚上十点了，她在睡觉。",
          pinyin: "Wǎnshang shí diǎn le, tā zài shuìjiào.",
          translationPt: "Já são dez da noite, ela está dormindo.",
          audioUrl: "/audio/hsk1/simulado-01/q03-1.mp3",
        },
      ],
      explanationPt:
        "“睡觉” significa dormir, combinando perfeitamente com a cena da pessoa dormindo na cama.",
      keyVocab: [
        { hanzi: "晚上", pinyin: "wǎnshang", meaningPt: "noite", hskLevel: 1 },
        { hanzi: "睡觉", pinyin: "shuìjiào", meaningPt: "dormir", hskLevel: 1 },
      ],
    },
    {
      number: 4,
      section: "listening",
      part: 1,
      partType: "listening_tf",
      imageId: "three-apples",
      correctAnswer: "F",
      audioLines: [
        {
          speaker: "M",
          text: "桌子上有五个苹果。",
          pinyin: "Zhuōzi shàng yǒu wǔ gè píngguǒ.",
          translationPt: "Há cinco maçãs em cima da mesa.",
          audioUrl: "/audio/hsk1/simulado-01/q04-1.mp3",
        },
      ],
      explanationPt:
        "Atenção ao número! O áudio diz “五个苹果” (cinco maçãs), mas a imagem mostra apenas três maçãs (三个苹果). Afirmação falsa.",
      keyVocab: [
        { hanzi: "桌子", pinyin: "zhuōzi", meaningPt: "mesa", hskLevel: 1 },
        { hanzi: "苹果", pinyin: "píngguǒ", meaningPt: "maçã", hskLevel: 1 },
      ],
    },
    {
      number: 5,
      section: "listening",
      part: 1,
      partType: "listening_tf",
      imageId: "raining-umbrella",
      correctAnswer: "T",
      audioLines: [
        {
          speaker: "F",
          text: "今天下雨了。",
          pinyin: "Jīntiān xiàyǔ le.",
          translationPt: "Hoje choveu / está chovendo.",
          audioUrl: "/audio/hsk1/simulado-01/q05-1.mp3",
        },
      ],
      explanationPt:
        "“今天下雨了” significa que hoje está chovendo, o que corresponde à imagem da pessoa caminhando na chuva com guarda-chuva.",
      keyVocab: [
        { hanzi: "今天", pinyin: "jīntiān", meaningPt: "hoje", hskLevel: 1 },
        { hanzi: "下雨", pinyin: "xiàyǔ", meaningPt: "chover", hskLevel: 1 },
      ],
    },

    // =========================================================================
    // SEÇÃO 1 — AUDIÇÃO · PARTE 2 (Q6–Q10): 1 frase + 3 imagens (A, B, C)
    // =========================================================================
    {
      number: 6,
      section: "listening",
      part: 2,
      partType: "listening_img3",
      imageOptions: [
        { label: "A", imageId: "calling-phone" },
        { label: "B", imageId: "watching-tv" },
        { label: "C", imageId: "writing-desk" },
      ],
      correctAnswer: "A",
      audioLines: [
        {
          speaker: "M",
          text: "姐姐在给朋友打电话。",
          pinyin: "Jiějie zài gěi péngyou dǎ diànhuà.",
          translationPt: "A irmã mais velha está ligando para um amigo.",
          audioUrl: "/audio/hsk1/simulado-01/q06-1.mp3",
        },
      ],
      explanationPt:
        "“打电话” significa telefonar/ligar. A imagem A mostra a mulher falando ao celular; B é assistir TV (看电视) e C é escrever (写字).",
      keyVocab: [
        { hanzi: "姐姐", pinyin: "jiějie", meaningPt: "irmã mais velha", hskLevel: 1 },
        { hanzi: "打电话", pinyin: "dǎ diànhuà", meaningPt: "telefonar / fazer ligação", hskLevel: 1 },
      ],
    },
    {
      number: 7,
      section: "listening",
      part: 2,
      partType: "listening_img3",
      imageOptions: [
        { label: "A", imageId: "dog-on-sofa" },
        { label: "B", imageId: "cat-under-chair" },
        { label: "C", imageId: "cup-on-table" },
      ],
      correctAnswer: "B",
      audioLines: [
        {
          speaker: "F",
          text: "小猫在椅子下面。",
          pinyin: "Xiǎo māo zài yǐzi xiàmian.",
          translationPt: "O gatinho está debaixo da cadeira.",
          audioUrl: "/audio/hsk1/simulado-01/q07-1.mp3",
        },
      ],
      explanationPt:
        "“小猫” (gatinho) + “椅子下面” (debaixo da cadeira) corresponde exatamente à imagem B.",
      keyVocab: [
        { hanzi: "猫", pinyin: "māo", meaningPt: "gato", hskLevel: 1 },
        { hanzi: "椅子", pinyin: "yǐzi", meaningPt: "cadeira", hskLevel: 1 },
        { hanzi: "下面", pinyin: "xiàmian", meaningPt: "embaixo / debaixo", hskLevel: 1 },
      ],
    },
    {
      number: 8,
      section: "listening",
      part: 2,
      partType: "listening_img3",
      imageOptions: [
        { label: "A", imageId: "eating-rice" },
        { label: "B", imageId: "cooking-kitchen" },
        { label: "C", imageId: "buying-clothes" },
      ],
      correctAnswer: "C",
      audioLines: [
        {
          speaker: "F",
          text: "我想去商店买新衣服。",
          pinyin: "Wǒ xiǎng qù shāngdiàn mǎi xīn yīfu.",
          translationPt: "Eu quero ir à loja comprar roupas novas.",
          audioUrl: "/audio/hsk1/simulado-01/q08-1.mp3",
        },
      ],
      explanationPt:
        "“商店” (loja) e “买新衣服” (comprar roupas novas) apontam para a imagem C.",
      keyVocab: [
        { hanzi: "商店", pinyin: "shāngdiàn", meaningPt: "loja", hskLevel: 1 },
        { hanzi: "买", pinyin: "mǎi", meaningPt: "comprar", hskLevel: 1 },
        { hanzi: "衣服", pinyin: "yīfu", meaningPt: "roupas", hskLevel: 1 },
      ],
    },
    {
      number: 9,
      section: "listening",
      part: 2,
      partType: "listening_img3",
      imageOptions: [
        { label: "A", imageId: "clock-8am" },
        { label: "B", imageId: "clock-330" },
        { label: "C", imageId: "clock-10am" },
      ],
      correctAnswer: "B",
      audioLines: [
        {
          speaker: "M",
          text: "现在是下午三点半。",
          pinyin: "Xiànzài shì xiàwǔ sān diǎn bàn.",
          translationPt: "Agora são três e meia da tarde.",
          audioUrl: "/audio/hsk1/simulado-01/q09-1.mp3",
        },
      ],
      explanationPt:
        "“三点半” significa 3:30 (três horas e meia). O relógio B marca 3h30, enquanto A marca 8h e C marca 10h.",
      keyVocab: [
        { hanzi: "现在", pinyin: "xiànzài", meaningPt: "agora", hskLevel: 1 },
        { hanzi: "下午", pinyin: "xiàwǔ", meaningPt: "tarde", hskLevel: 1 },
        { hanzi: "半", pinyin: "bàn", meaningPt: "meio / meia", hskLevel: 1 },
      ],
    },
    {
      number: 10,
      section: "listening",
      part: 2,
      partType: "listening_img3",
      imageOptions: [
        { label: "A", imageId: "taking-taxi" },
        { label: "B", imageId: "riding-train" },
        { label: "C", imageId: "flying-plane" },
      ],
      correctAnswer: "C",
      audioLines: [
        {
          speaker: "F",
          text: "爸爸明天坐飞机去北京。",
          pinyin: "Bàba míngtiān zuò fēijī qù Běijīng.",
          translationPt: "O papai vai a Pequim de avião amanhã.",
          audioUrl: "/audio/hsk1/simulado-01/q10-1.mp3",
        },
      ],
      explanationPt:
        "“坐飞机” significa ir/viajar de avião (imagem C). A mostra táxi (出租车) e B mostra trem (火车).",
      keyVocab: [
        { hanzi: "明天", pinyin: "míngtiān", meaningPt: "amanhã", hskLevel: 1 },
        { hanzi: "飞机", pinyin: "fēijī", meaningPt: "avião", hskLevel: 1 },
      ],
    },

    // =========================================================================
    // SEÇÃO 1 — AUDIÇÃO · PARTE 3 (Q11–Q15): 5 diálogos + 5 imagens (A–E)
    // =========================================================================
    {
      number: 11,
      section: "listening",
      part: 3,
      partType: "listening_match_img",
      correctAnswer: "D",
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
      explanationPt:
        "O homem responde “我在用电脑工作” (Estou usando o computador para trabalhar), que corresponde à imagem D.",
      keyVocab: [
        { hanzi: "电脑", pinyin: "diànnǎo", meaningPt: "computador", hskLevel: 1 },
        { hanzi: "工作", pinyin: "gōngzuò", meaningPt: "trabalhar / trabalho", hskLevel: 1 },
      ],
    },
    {
      number: 12,
      section: "listening",
      part: 3,
      partType: "listening_match_img",
      correctAnswer: "A",
      audioLines: [
        {
          speaker: "M",
          text: "你哥哥在哪里工作？",
          pinyin: "Nǐ gēge zài nǎlǐ gōngzuò?",
          translationPt: "Onde o seu irmão mais velho trabalha?",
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
      explanationPt:
        "“医生” (médico) e “医院” (hospital) associam o diálogo diretamente à imagem A.",
      keyVocab: [
        { hanzi: "医生", pinyin: "yīshēng", meaningPt: "médico", hskLevel: 1 },
        { hanzi: "医院", pinyin: "yīyuàn", meaningPt: "hospital", hskLevel: 1 },
      ],
    },
    {
      number: 13,
      section: "listening",
      part: 3,
      partType: "listening_match_img",
      correctAnswer: "E",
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
          translationPt: "Combinado, eu gosto muito de assistir filmes.",
          audioUrl: "/audio/hsk1/simulado-01/q13-2.mp3",
        },
      ],
      explanationPt:
        "“看电影” significa assistir a um filme, correspondendo à imagem E (dois amigos no cinema).",
      keyVocab: [
        { hanzi: "电影", pinyin: "diànyǐng", meaningPt: "filme", hskLevel: 1 },
        { hanzi: "非常", pinyin: "fēicháng", meaningPt: "muito / extremamente", hskLevel: 1 },
      ],
    },
    {
      number: 14,
      section: "listening",
      part: 3,
      partType: "listening_match_img",
      correctAnswer: "B",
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
      explanationPt:
        "“老师” (professora) + “上课” (dar/ter aula) + “教室” (sala de aula) corresponde à imagem B.",
      keyVocab: [
        { hanzi: "老师", pinyin: "lǎoshī", meaningPt: "professor(a)", hskLevel: 1 },
        { hanzi: "上课", pinyin: "shàngkè", meaningPt: "dar aula / ter aula", hskLevel: 1 },
      ],
    },
    {
      number: 15,
      section: "listening",
      part: 3,
      partType: "listening_match_img",
      correctAnswer: "C",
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
      explanationPt:
        "O diálogo fala sobre comprar frutas (“水果”, “苹果六块”), o que corresponde à imagem C.",
      keyVocab: [
        { hanzi: "水果", pinyin: "shuǐguǒ", meaningPt: "fruta", hskLevel: 1 },
        { hanzi: "多少钱", pinyin: "duōshao qián", meaningPt: "quanto custa", hskLevel: 1 },
      ],
    },

    // =========================================================================
    // SEÇÃO 1 — AUDIÇÃO · PARTE 4 (Q16–Q20): fala + pergunta + 3 opções texto
    // =========================================================================
    {
      number: 16,
      section: "listening",
      part: 4,
      partType: "listening_mcq",
      correctAnswer: "B",
      audioLines: [
        {
          speaker: "F",
          text: "明天是星期六，我们不用上班。",
          pinyin: "Míngtiān shì xīngqīliù, wǒmen búyòng shàngbān.",
          translationPt: "Amanhã é sábado, nós não precisamos trabalhar.",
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
      textOptions: [
        { label: "A", hanzi: "星期四", pinyin: "xīngqīsì", translationPt: "quinta-feira" },
        { label: "B", hanzi: "星期五", pinyin: "xīngqīwǔ", translationPt: "sexta-feira" },
        { label: "C", hanzi: "星期六", pinyin: "xīngqīliù", translationPt: "sábado" },
      ],
      explanationPt:
        "Pegadinha clássica do HSK 1! A mulher diz que AMANHÃ é sábado (明天是星期六), mas a pergunta é sobre HOJE (今天是星期几). Logo, hoje é sexta-feira (星期五).",
      keyVocab: [
        { hanzi: "星期五", pinyin: "xīngqīwǔ", meaningPt: "sexta-feira", hskLevel: 1 },
        { hanzi: "上班", pinyin: "shàngbān", meaningPt: "ir trabalhar", hskLevel: 1 },
      ],
    },
    {
      number: 17,
      section: "listening",
      part: 4,
      partType: "listening_mcq",
      correctAnswer: "A",
      audioLines: [
        {
          speaker: "M",
          text: "我学习汉语两年了，我的汉语老师姓李。",
          pinyin: "Wǒ xuéxí Hànyǔ liǎng nián le, wǒ de Hànyǔ lǎoshī xìng Lǐ.",
          translationPt: "Eu estudo mandarim há dois anos, meu professor de mandarim tem sobrenome Li.",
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
      textOptions: [
        { label: "A", hanzi: "两年", pinyin: "liǎng nián", translationPt: "dois anos" },
        { label: "B", hanzi: "三年", pinyin: "sān nián", translationPt: "três anos" },
        { label: "C", hanzi: "两个月", pinyin: "liǎng gè yuè", translationPt: "dois meses" },
      ],
      explanationPt:
        "O falante afirma claramente “我学习汉语两年了” (Estudo mandarim há dois anos). Resposta correta: A (两年).",
      keyVocab: [
        { hanzi: "汉语", pinyin: "Hànyǔ", meaningPt: "língua chinesa / mandarim", hskLevel: 1 },
        { hanzi: "学习", pinyin: "xuéxí", meaningPt: "estudar", hskLevel: 1 },
      ],
    },
    {
      number: 18,
      section: "listening",
      part: 4,
      partType: "listening_mcq",
      correctAnswer: "C",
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
      textOptions: [
        { label: "A", hanzi: "爸爸", pinyin: "bàba", translationPt: "papai" },
        { label: "B", hanzi: "弟弟", pinyin: "dìdi", translationPt: "irmão mais novo" },
        { label: "C", hanzi: "妈妈", pinyin: "māma", translationPt: "mamãe" },
      ],
      explanationPt:
        "Ela explica o motivo: “我妈妈生病了” (Minha mãe ficou doente). Portanto, a resposta certa é C (妈妈).",
      keyVocab: [
        { hanzi: "对不起", pinyin: "duìbuqǐ", meaningPt: "desculpe", hskLevel: 1 },
        { hanzi: "生病", pinyin: "shēngbìng", meaningPt: "ficar doente", hskLevel: 1 },
      ],
    },
    {
      number: 19,
      section: "listening",
      part: 4,
      partType: "listening_mcq",
      correctAnswer: "A",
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
      textOptions: [
        { label: "A", hanzi: "很好吃", pinyin: "hěn hǎochī", translationPt: "muito gostosa" },
        { label: "B", hanzi: "很贵", pinyin: "hěn guì", translationPt: "muito cara" },
        { label: "C", hanzi: "很少", pinyin: "hěn shǎo", translationPt: "muito pouca" },
      ],
      explanationPt:
        "A pergunta quer saber sobre a comida (“菜怎么样?”), e o áudio diz “这个饭店的菜很好吃” (muito gostosa). Resposta A.",
      keyVocab: [
        { hanzi: "饭店", pinyin: "fàndiàn", meaningPt: "restaurante / hotel", hskLevel: 1 },
        { hanzi: "好吃", pinyin: "hǎochī", meaningPt: "gostoso / delicioso", hskLevel: 1 },
      ],
    },
    {
      number: 20,
      section: "listening",
      part: 4,
      partType: "listening_mcq",
      correctAnswer: "B",
      audioLines: [
        {
          speaker: "F",
          text: "上午九点半，我和同学一起去公园走路。",
          pinyin: "Shàngwǔ jiǔ diǎn bàn, wǒ hé tóngxué yìqǐ qù gōngyuán zǒulù.",
          translationPt: "Às nove e meia da manhã, eu e meu colega vamos juntos caminhar no parque.",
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
      textOptions: [
        { label: "A", hanzi: "老师", pinyin: "lǎoshī", translationPt: "professor(a)" },
        { label: "B", hanzi: "同学", pinyin: "tóngxué", translationPt: "colega de classe" },
        { label: "C", hanzi: "妹妹", pinyin: "mèimei", translationPt: "irmã mais nova" },
      ],
      explanationPt:
        "Ela diz “我和同学一起去公园” (Eu vou ao parque junto com meu colega de classe). Resposta correta: B (同学).",
      keyVocab: [
        { hanzi: "同学", pinyin: "tóngxué", meaningPt: "colega de classe", hskLevel: 1 },
        { hanzi: "公园", pinyin: "gōngyuán", meaningPt: "parque", hskLevel: 1 },
      ],
    },

    // =========================================================================
    // SEÇÃO 2 — LEITURA · PARTE 1 (Q21–Q25): Palavra/frase + imagem -> V/F
    // =========================================================================
    {
      number: 21,
      section: "reading",
      part: 1,
      partType: "reading_tf",
      promptHanzi: "自行车",
      promptPinyin: "zìxíngchē",
      promptTranslationPt: "bicicleta",
      imageId: "bicycle-park",
      correctAnswer: "T",
      explanationPt:
        "“自行车” (literalmente: veículo que anda por conta própria) significa bicicleta, exatamente o que aparece na imagem.",
      keyVocab: [
        { hanzi: "自行车", pinyin: "zìxíngchē", meaningPt: "bicicleta", hskLevel: 1 },
      ],
    },
    {
      number: 22,
      section: "reading",
      part: 1,
      partType: "reading_tf",
      promptHanzi: "一杯牛奶",
      promptPinyin: "yì bēi niúnǎi",
      promptTranslationPt: "um copo de leite",
      imageId: "hot-coffee",
      correctAnswer: "F",
      explanationPt:
        "O texto diz “一杯牛奶” (um copo de leite), mas a imagem mostra uma xícara de café escuro fumegante (咖啡). Portanto, falso.",
      keyVocab: [
        { hanzi: "牛奶", pinyin: "niúnǎi", meaningPt: "leite", hskLevel: 1 },
        { hanzi: "咖啡", pinyin: "kāfēi", meaningPt: "café", hskLevel: 1 },
      ],
    },
    {
      number: 23,
      section: "reading",
      part: 1,
      partType: "reading_tf",
      promptHanzi: "一家人一起吃饭",
      promptPinyin: "yì jiā rén yìqǐ chīfàn",
      promptTranslationPt: "uma família comendo junta",
      imageId: "family-dinner",
      correctAnswer: "T",
      explanationPt:
        "“一家人” (uma família) + “一起吃饭” (comer juntos) descreve exatamente a cena da família à mesa.",
      keyVocab: [
        { hanzi: "家人", pinyin: "jiārén", meaningPt: "familiares", hskLevel: 1 },
        { hanzi: "一起", pinyin: "yìqǐ", meaningPt: "juntos", hskLevel: 1 },
      ],
    },
    {
      number: 24,
      section: "reading",
      part: 1,
      partType: "reading_tf",
      promptHanzi: "踢足球",
      promptPinyin: "tī zúqiú",
      promptTranslationPt: "jogar futebol",
      imageId: "playing-football",
      correctAnswer: "T",
      explanationPt:
        "“踢足球” significa jogar (chutar) futebol, correspondendo perfeitamente à imagem.",
      keyVocab: [
        { hanzi: "踢足球", pinyin: "tī zúqiú", meaningPt: "jogar futebol", hskLevel: 1 },
      ],
    },
    {
      number: 25,
      section: "reading",
      part: 1,
      partType: "reading_tf",
      promptHanzi: "今天很冷，下雪了。",
      promptPinyin: "Jīntiān hěn lěng, xiàxuě le.",
      promptTranslationPt: "Hoje está muito frio, nevou.",
      imageId: "sunny-beach",
      correctAnswer: "F",
      explanationPt:
        "A frase fala em muito frio e neve (“很冷”, “下雪了”), o oposto da imagem ensolarada e quente (很热).",
      keyVocab: [
        { hanzi: "冷", pinyin: "lěng", meaningPt: "frio", hskLevel: 1 },
        { hanzi: "热", pinyin: "rè", meaningPt: "quente", hskLevel: 1 },
      ],
    },

    // =========================================================================
    // SEÇÃO 2 — LEITURA · PARTE 2 (Q26–Q30): 5 frases + 5 imagens (A–E)
    // =========================================================================
    {
      number: 26,
      section: "reading",
      part: 2,
      partType: "reading_match_img",
      promptHanzi: "中午我想吃一碗面条。",
      promptPinyin: "Zhōngwǔ wǒ xiǎng chī yì wǎn miàntiáo.",
      promptTranslationPt: "No almoço (meio-dia) eu quero comer uma tigela de macarrão.",
      correctAnswer: "C",
      explanationPt:
        "“面条” significa macarrão, que aparece fumegante na tigela da imagem C.",
      keyVocab: [
        { hanzi: "中午", pinyin: "zhōngwǔ", meaningPt: "meio-dia", hskLevel: 1 },
        { hanzi: "面条", pinyin: "miàntiáo", meaningPt: "macarrão", hskLevel: 1 },
      ],
    },
    {
      number: 27,
      section: "reading",
      part: 2,
      partType: "reading_match_img",
      promptHanzi: "周末我喜欢去图书馆看书。",
      promptPinyin: "Zhōumò wǒ xǐhuan qù túshūguǎn kànshū.",
      promptTranslationPt: "No fim de semana eu gosto de ir à biblioteca ler livros.",
      correctAnswer: "E",
      explanationPt:
        "“图书馆” significa biblioteca — imagem E (estantes cheias de livros e mesa de leitura).",
      keyVocab: [
        { hanzi: "周末", pinyin: "zhōumò", meaningPt: "fim de semana", hskLevel: 1 },
        { hanzi: "图书馆", pinyin: "túshūguǎn", meaningPt: "biblioteca", hskLevel: 1 },
      ],
    },
    {
      number: 28,
      section: "reading",
      part: 2,
      partType: "reading_match_img",
      promptHanzi: "早上七点半，弟弟去上学。",
      promptPinyin: "Zǎoshang qī diǎn bàn, dìdi qù shàngxué.",
      promptTranslationPt: "Às sete e meia da manhã, o irmão mais novo vai para a escola.",
      correctAnswer: "A",
      explanationPt:
        "“去上学” significa ir para a escola — imagem A (menino de mochila indo estudar).",
      keyVocab: [
        { hanzi: "早上", pinyin: "zǎoshang", meaningPt: "manhã", hskLevel: 1 },
        { hanzi: "上学", pinyin: "shàngxué", meaningPt: "ir à escola", hskLevel: 1 },
      ],
    },
    {
      number: 29,
      section: "reading",
      part: 2,
      partType: "reading_match_img",
      promptHanzi: "休息的时候，她爱听音乐。",
      promptPinyin: "Xiūxi de shíhou, tā ài tīng yīnyuè.",
      promptTranslationPt: "Quando descansa, ela adora ouvir música.",
      correctAnswer: "B",
      explanationPt:
        "“听音乐” significa ouvir música, correspondendo à jovem com fones de ouvido na imagem B.",
      keyVocab: [
        { hanzi: "休息", pinyin: "xiūxi", meaningPt: "descansar", hskLevel: 1 },
        { hanzi: "音乐", pinyin: "yīnyuè", meaningPt: "música", hskLevel: 1 },
      ],
    },
    {
      number: 30,
      section: "reading",
      part: 2,
      partType: "reading_match_img",
      promptHanzi: "这个宾馆的房间很大，也很干净。",
      promptPinyin: "Zhège bīnguǎn de fángjiān hěn dà, yě hěn gānjìng.",
      promptTranslationPt: "O quarto deste hotel é muito grande e também muito limpo.",
      correctAnswer: "D",
      explanationPt:
        "“宾馆的房间” significa quarto de hotel — imagem D.",
      keyVocab: [
        { hanzi: "房间", pinyin: "fángjiān", meaningPt: "quarto / cômodo", hskLevel: 1 },
        { hanzi: "干净", pinyin: "gānjìng", meaningPt: "limpo", hskLevel: 1 },
      ],
    },

    // =========================================================================
    // SEÇÃO 2 — LEITURA · PARTE 3 (Q31–Q35): 5 perguntas + 5 respostas (A–E)
    // =========================================================================
    {
      number: 31,
      section: "reading",
      part: 3,
      partType: "reading_match_dialogue",
      promptHanzi: "请问，现在几点了？",
      promptPinyin: "Qǐngwèn, xiànzài jǐ diǎn le?",
      promptTranslationPt: "Com licença, que horas são agora?",
      correctAnswer: "C",
      explanationPt:
        "A pergunta “现在几点了？” (Que horas são agora?) pede um horário: C (“现在九点半。” — Agora são nove e meia).",
      keyVocab: [
        { hanzi: "请问", pinyin: "qǐngwèn", meaningPt: "com licença / posso perguntar", hskLevel: 1 },
        { hanzi: "几点", pinyin: "jǐ diǎn", meaningPt: "que horas", hskLevel: 1 },
      ],
    },
    {
      number: 32,
      section: "reading",
      part: 3,
      partType: "reading_match_dialogue",
      promptHanzi: "谢谢你帮我买书！",
      promptPinyin: "Xièxie nǐ bāng wǒ mǎi shū!",
      promptTranslationPt: "Obrigado por me ajudar a comprar o livro!",
      correctAnswer: "A",
      explanationPt:
        "A resposta natural para um agradecimento (“谢谢”) é A: “不用谢。” (De nada).",
      keyVocab: [
        { hanzi: "谢谢", pinyin: "xièxie", meaningPt: "obrigado(a)", hskLevel: 1 },
        { hanzi: "帮", pinyin: "bāng", meaningPt: "ajudar", hskLevel: 1 },
      ],
    },
    {
      number: 33,
      section: "reading",
      part: 3,
      partType: "reading_match_dialogue",
      promptHanzi: "这个杯子多少钱？",
      promptPinyin: "Zhège bēizi duōshao qián?",
      promptTranslationPt: "Quanto custa este copo / xícara?",
      correctAnswer: "D",
      explanationPt:
        "“多少钱？” pergunta o preço. A resposta com valor monetário é D: “二十块钱。” (Vinte yuans).",
      keyVocab: [
        { hanzi: "杯子", pinyin: "bēizi", meaningPt: "copo / xícara", hskLevel: 1 },
        { hanzi: "块", pinyin: "kuài", meaningPt: "yuan (unidade monetária)", hskLevel: 1 },
      ],
    },
    {
      number: 34,
      section: "reading",
      part: 3,
      partType: "reading_match_dialogue",
      promptHanzi: "你是哪国人？",
      promptPinyin: "Nǐ shì nǎ guó rén?",
      promptTranslationPt: "De que país você é?",
      correctAnswer: "B",
      explanationPt:
        "“哪国人” pergunta a nacionalidade. A resposta correspondente é B: “我是巴西人。” (Eu sou brasileiro/a).",
      keyVocab: [
        { hanzi: "哪", pinyin: "nǎ", meaningPt: "qual", hskLevel: 1 },
        { hanzi: "国", pinyin: "guó", meaningPt: "país", hskLevel: 1 },
      ],
    },
    {
      number: 35,
      section: "reading",
      part: 3,
      partType: "reading_match_dialogue",
      promptHanzi: "你知道你弟弟在哪儿吗？",
      promptPinyin: "Nǐ zhīdào nǐ dìdi zài nǎr ma?",
      promptTranslationPt: "Você sabe onde está o seu irmão mais novo?",
      correctAnswer: "E",
      explanationPt:
        "A pergunta busca a localização do irmão (“在哪儿”). A resposta E informa onde ele está e o que faz: “他在房间里学习呢。”",
      keyVocab: [
        { hanzi: "知道", pinyin: "zhīdào", meaningPt: "saber", hskLevel: 1 },
        { hanzi: "哪儿", pinyin: "nǎr", meaningPt: "onde", hskLevel: 1 },
      ],
    },

    // =========================================================================
    // SEÇÃO 2 — LEITURA · PARTE 4 (Q36–Q40): Preencher lacuna com banco A–E
    // =========================================================================
    {
      number: 36,
      section: "reading",
      part: 4,
      partType: "reading_fill_blank",
      promptHanzi: "很高兴（  ）你！",
      promptPinyin: "Hěn gāoxìng (  ) nǐ!",
      promptTranslationPt: "Muito prazer em conhecer você!",
      correctAnswer: "B",
      explanationPt:
        "A expressão fixa “很高兴认识你” significa “Muito prazer em conhecê-lo(a)”. Logo, a lacuna pede B (认识 — conhecer).",
      keyVocab: [
        { hanzi: "高兴", pinyin: "gāoxìng", meaningPt: "feliz / contente", hskLevel: 1 },
        { hanzi: "认识", pinyin: "rènshi", meaningPt: "conhecer", hskLevel: 1 },
      ],
    },
    {
      number: 37,
      section: "reading",
      part: 4,
      partType: "reading_fill_blank",
      promptHanzi: "今天的（  ）很好，不冷也不热。",
      promptPinyin: "Jīntiān de (  ) hěn hǎo, bù lěng yě bú rè.",
      promptTranslationPt: "O tempo de hoje está muito bom, nem frio nem quente.",
      correctAnswer: "A",
      explanationPt:
        "Como a frase continua com “不冷也不热” (nem frio nem quente), o substantivo que falta é A: “天气” (tempo / clima).",
      keyVocab: [
        { hanzi: "天气", pinyin: "tiānqì", meaningPt: "tempo / clima", hskLevel: 1 },
      ],
    },
    {
      number: 38,
      section: "reading",
      part: 4,
      partType: "reading_fill_blank",
      promptHanzi: "女：请问，你想（  ）点儿什么？",
      promptPinyin: "Nǚ: Qǐngwèn, nǐ xiǎng (  ) diǎnr shénme?",
      secondLineHanzi: "男：我想来一杯热茶，谢谢。",
      secondLinePinyin: "Nán: Wǒ xiǎng lái yì bēi rè chá, xièxie.",
      promptTranslationPt: "Mulher: Com licença, o que você gostaria de beber? / Homem: Quero uma xícara de chá quente, obrigado.",
      correctAnswer: "C",
      explanationPt:
        "A resposta pede “一杯热茶” (uma xícara de chá quente), portanto o verbo da pergunta é C: “喝” (beber).",
      keyVocab: [
        { hanzi: "喝", pinyin: "hē", meaningPt: "beber", hskLevel: 1 },
        { hanzi: "点儿", pinyin: "diǎnr", meaningPt: "um pouco", hskLevel: 1 },
      ],
    },
    {
      number: 39,
      section: "reading",
      part: 4,
      partType: "reading_fill_blank",
      promptHanzi: "我非常（  ）吃中国菜。",
      promptPinyin: "Wǒ fēicháng (  ) chī Zhōngguó cài.",
      promptTranslationPt: "Eu gosto muito de comer comida chinesa.",
      correctAnswer: "E",
      explanationPt:
        "Antes de um verbo (“吃” — comer) e após “非常” (muito), encaixa-se o verbo de preferência E: “喜欢” (gostar).",
      keyVocab: [
        { hanzi: "喜欢", pinyin: "xǐhuan", meaningPt: "gostar", hskLevel: 1 },
        { hanzi: "中国菜", pinyin: "Zhōngguó cài", meaningPt: "comida chinesa", hskLevel: 1 },
      ],
    },
    {
      number: 40,
      section: "reading",
      part: 4,
      partType: "reading_fill_blank",
      promptHanzi: "女：你什么时候去上海？",
      promptPinyin: "Nǚ: Nǐ shénme shíhou qù Shànghǎi?",
      secondLineHanzi: "男：下个（  ）三去。",
      secondLinePinyin: "Nán: Xià gè (  ) sān qù.",
      promptTranslationPt: "Mulher: Quando você vai para Xangai? / Homem: Vou na próxima quarta-feira.",
      correctAnswer: "D",
      explanationPt:
        "“下个星期三” significa “na próxima quarta-feira”. A palavra que completa a estrutura antes do número “三” é D (星期).",
      keyVocab: [
        { hanzi: "什么时候", pinyin: "shénme shíhou", meaningPt: "quando", hskLevel: 1 },
        { hanzi: "星期", pinyin: "xīngqī", meaningPt: "semana", hskLevel: 1 },
      ],
    },
  ],
};

