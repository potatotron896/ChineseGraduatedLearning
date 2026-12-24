import type { CharacterEtymology, HskLevel } from "../types/story";

/**
 * Rich Etymological Character Dictionary (Hanzi -> Formation, Radicals & Isolated Meaning in PT-BR)
 */
export const CHARACTER_DICTIONARY: Record<string, CharacterEtymology> = {
  "户": {
    char: "户",
    pinyin: "hù",
    hskLevel: 2,
    isolatedMeaningPt: "porta de folha simples / lar / família",
    formationExplanationPt: "Pictograma antigo de uma porta de uma única folha (metade de 门 'porta dupla'). Por extensão, passou a designar um lar ou unidade familiar.",
    components: [
      { symbol: "户", pinyin: "hù", meaningPt: "porta de folha única", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "窗户", pinyin: "chuānghu", meaningPt: "janela" }
    ]
  },
  "流": {
    char: "流",
    pinyin: "liú",
    hskLevel: 2,
    isolatedMeaningPt: "fluir / escorrer / corrente",
    formationExplanationPt: "Fono-semântico (形声): radical 氵 (água) à esquerda indica movimento de líquido; 㐬 à direita atua como componente fonético e evocava fios/correnteza levados pela água.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água / líquido", role: "semântico" },
      { symbol: "㐬", pinyin: "liú", meaningPt: "componente fonético (correnteza)", role: "fonético" }
    ],
    commonExamples: [
      { word: "流血", pinyin: "liúxuè", meaningPt: "sangrar / escorrer sangue" }
    ]
  },
  "斯": {
    char: "斯",
    pinyin: "sī",
    hskLevel: 1,
    isolatedMeaningPt: "este / transliteração fonética (s)",
    formationExplanationPt: "Fono-semântico (形声): junta 其 (qí, componente fonético) e 斤 (jīn, machado, sentido antigo de 'partir/cortar'); no mandarim moderno é amplamente usado em nomes estrangeiros.",
    components: [
      { symbol: "其", pinyin: "qí", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "斤", pinyin: "jīn", meaningPt: "machado", role: "semântico" }
    ],
    commonExamples: [
      { word: "汉斯", pinyin: "Hànsī", meaningPt: "Hans (nome próprio)" }
    ]
  },
  "爷": {
    char: "爷",
    pinyin: "yé",
    hskLevel: 1,
    isolatedMeaningPt: "avô / senhor idoso",
    formationExplanationPt: "Fono-semântico simplificado de 爺: combina 父 (fù, 'pai', semântico) no topo com 卩 (jié, forma simplificada do componente fonético 耶 yé).",
    components: [
      { symbol: "父", pinyin: "fù", meaningPt: "pai / figura paterna", role: "semântico" },
      { symbol: "卩", pinyin: "jié", meaningPt: "componente fonético simplificado", role: "fonético" }
    ],
    commonExamples: [
      { word: "爷爷", pinyin: "yéye", meaningPt: "avô (paterno)" }
    ]
  },
  "妹": {
    char: "妹",
    pinyin: "mèi",
    hskLevel: 1,
    isolatedMeaningPt: "irmã mais nova",
    formationExplanationPt: "Fono-semântico (形声): radical 女 (nǚ, 'mulher') à esquerda indica gênero feminino; 未 (wèi, 'ainda não', fonético) sugere a filha mais jovem.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher", role: "semântico" },
      { symbol: "未", pinyin: "wèi", meaningPt: "ainda não (fonético)", role: "fonético" }
    ],
    commonExamples: [
      { word: "妹妹", pinyin: "mèimei", meaningPt: "irmã mais nova" }
    ]
  },
  "林": {
    char: "林",
    pinyin: "lín",
    hskLevel: 1,
    isolatedMeaningPt: "bosque / floresta / sobrenome comum (Lin)",
    formationExplanationPt: "Ideograma composto (会意): duas árvores (木 + 木) lado a lado formando um bosque.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "árvore / madeira (duplicado)", role: "semântico" }
    ],
    commonExamples: [
      { word: "森林", pinyin: "sēnlín", meaningPt: "floresta densa" },
      { word: "林明", pinyin: "Lín Míng", meaningPt: "Lin Ming (nome próprio)" }
    ]
  },
  "明": {
    char: "明",
    pinyin: "míng",
    hskLevel: 1,
    isolatedMeaningPt: "brilhante / claro / próximo (dia/ano)",
    formationExplanationPt: "Ideograma clássico: junta o Sol (日) à esquerda e a Lua (月) à direita — os dois maiores astros luminosos juntos simbolizando 'claridade / brilho'.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol / dia", role: "semântico" },
      { symbol: "月", pinyin: "yuè", meaningPt: "lua / mês", role: "semântico" }
    ],
    commonExamples: [
      { word: "明天", pinyin: "míngtiān", meaningPt: "amanhã" },
      { word: "明白", pinyin: "míngbai", meaningPt: "entender / claro" }
    ]
  },
  "今": {
    char: "今",
    pinyin: "jīn",
    hskLevel: 1,
    isolatedMeaningPt: "agora / atual / presente",
    formationExplanationPt: "Pictograma antigo de um sino ou cobertura apontando para o momento imediato ('o agora').",
    components: [
      { symbol: "亼", pinyin: "jí", meaningPt: "reunir / cobertura superior", role: "estrutural" }
    ],
    commonExamples: [
      { word: "今天", pinyin: "jīntiān", meaningPt: "hoje" },
      { word: "今年", pinyin: "jīnnián", meaningPt: "este ano" }
    ]
  },
  "天": {
    char: "天",
    pinyin: "tiān",
    hskLevel: 1,
    isolatedMeaningPt: "céu / dia / clima",
    formationExplanationPt: "Mostra uma pessoa de braços abertos (大 'grande') com uma linha horizontal acima da cabeça (一), indicando o firmamento ou o céu acima da humanidade.",
    components: [
      { symbol: "一", pinyin: "yī", meaningPt: "um / linha superior do firmamento", role: "pictográfico" },
      { symbol: "大", pinyin: "dà", meaningPt: "grande / pessoa de braços abertos", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "今天", pinyin: "jīntiān", meaningPt: "hoje" },
      { word: "天气", pinyin: "tiānqì", meaningPt: "clima / tempo" }
    ]
  },
  "早": {
    char: "早",
    pinyin: "zǎo",
    hskLevel: 1,
    isolatedMeaningPt: "cedo / manhã",
    formationExplanationPt: "Ideograma: o Sol (日) nascendo logo acima da copa das plantas ou da linha do horizonte (十), simbolizando o início da manhã.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol", role: "semântico" },
      { symbol: "十", pinyin: "shí", meaningPt: "horizonte / haste de planta ao amanhecer", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "早上", pinyin: "zǎoshang", meaningPt: "manhã (início do dia)" },
      { word: "早饭", pinyin: "zǎofàn", meaningPt: "café da manhã" }
    ]
  },
  "上": {
    char: "上",
    pinyin: "shàng",
    hskLevel: 1,
    isolatedMeaningPt: "em cima / subir / ir para / parte de",
    formationExplanationPt: "Indicativo simples (指事): um traço vertical apontando acima de uma linha base horizontal.",
    components: [
      { symbol: "卜", pinyin: "bǔ", meaningPt: "marcador vertical superior", role: "pictográfico" },
      { symbol: "一", pinyin: "yī", meaningPt: "linha base horizontal", role: "estrutural" }
    ],
    commonExamples: [
      { word: "早上", pinyin: "zǎoshang", meaningPt: "manhã" },
      { word: "桌子上", pinyin: "zhuōzi shàng", meaningPt: "em cima da mesa" }
    ]
  },
  "去": {
    char: "去",
    pinyin: "qù",
    hskLevel: 1,
    isolatedMeaningPt: "ir / partir (afastando-se de onde se fala)",
    formationExplanationPt: "Originalmente mostrava uma pessoa saindo de uma caverna ou recinto: terra/local acima (土) e uma abertura abaixo (厶).",
    components: [
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / chão", role: "semântico" },
      { symbol: "厶", pinyin: "sī", meaningPt: "recinto / passo de saída", role: "estrutural" }
    ],
    commonExamples: [
      { word: "回去", pinyin: "huíqù", meaningPt: "voltar para lá" },
      { word: "去年", pinyin: "qùnián", meaningPt: "ano passado" }
    ]
  },
  "了": {
    char: "了",
    pinyin: "le",
    hskLevel: 1,
    isolatedMeaningPt: "partícula de ação concluída ou mudança de estado",
    formationExplanationPt: "Partícula gramatical essencial do Mandarim: logo após um verbo indica que a ação se concretizou; no fim da frase indica nova situação.",
    components: [
      { symbol: "了", pinyin: "le", meaningPt: "traço contínuo de conclusão", role: "estrutural" }
    ]
  },
  "北": {
    char: "北",
    pinyin: "běi",
    hskLevel: 1,
    isolatedMeaningPt: "norte",
    formationExplanationPt: "Pictograma de duas pessoas de costas uma para a outra. Como as casas chinesas tradicionais olhavam para o sul, 'dar as costas' (背) significava apontar para o Norte.",
    components: [
      { symbol: "爿", pinyin: "pán", meaningPt: "pessoa voltada para a esquerda", role: "pictográfico" },
      { symbol: "匕", pinyin: "bǐ", meaningPt: "pessoa voltada para a direita", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "北京", pinyin: "Běijīng", meaningPt: "Pequim (Capital do Norte)" },
      { word: "北边", pinyin: "běibian", meaningPt: "lado norte" }
    ]
  },
  "京": {
    char: "京",
    pinyin: "jīng",
    hskLevel: 1,
    isolatedMeaningPt: "capital",
    formationExplanationPt: "Pictograma de uma torre alta de palácio construída sobre uma colina elevada (亠 telhado + 口 janela + 小 pilares), simbolizando a capital imperial.",
    components: [
      { symbol: "亠", pinyin: "tóu", meaningPt: "telhado alto", role: "pictográfico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "câmara central", role: "pictográfico" },
      { symbol: "小", pinyin: "xiǎo", meaningPt: "base elevada / pilares", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "北京", pinyin: "Běijīng", meaningPt: "Pequim" }
    ]
  },
  "的": {
    char: "的",
    pinyin: "de",
    hskLevel: 1,
    isolatedMeaningPt: "de (partícula possessiva ou descritiva)",
    formationExplanationPt: "Conecta um possuidor ou qualidade ao substantivo que vem depois (Modificador + 的 + Substantivo). Graficamente une 白 (branco/claro) + 勺 (concha/alvo).",
    components: [
      { symbol: "白", pinyin: "bái", meaningPt: "branco / claro", role: "semântico" },
      { symbol: "勺", pinyin: "sháo", meaningPt: "colher / centro do alvo", role: "fonético" }
    ],
    commonExamples: [
      { word: "我的", pinyin: "wǒ de", meaningPt: "meu / minha" },
      { word: "好喝的茶", pinyin: "hǎohē de chá", meaningPt: "chá saboroso" }
    ]
  },
  "一": {
    char: "一",
    pinyin: "yī",
    hskLevel: 1,
    isolatedMeaningPt: "um / único",
    formationExplanationPt: "Um único traço horizontal representando a unidade e o início da contagem.",
    components: [
      { symbol: "一", pinyin: "yī", meaningPt: "traço horizontal unitário", role: "pictográfico" }
    ]
  },
  "家": {
    char: "家",
    pinyin: "jiā",
    hskLevel: 1,
    isolatedMeaningPt: "casa / família / classificador para lojas e restaurantes",
    formationExplanationPt: "Ideograma histórico: um telhado de casa (宀) abrigando um porco doméstico (豕) embaixo — na China antiga, ter criação sob um teto definia um lar estabelecido.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "telhado / teto de casa", role: "semântico" },
      { symbol: "豕", pinyin: "shǐ", meaningPt: "porco / criação doméstica", role: "semântico" }
    ],
    commonExamples: [
      { word: "回家", pinyin: "huíjiā", meaningPt: "voltar para casa" },
      { word: "一家茶馆", pinyin: "yì jiā cháguǎn", meaningPt: "uma casa de chá" }
    ]
  },
  "茶": {
    char: "茶",
    pinyin: "chá",
    hskLevel: 1,
    isolatedMeaningPt: "chá (planta e bebida)",
    formationExplanationPt: "Uma pessoa (人) colhendo folhas de ervas/plantas (艹 no topo) entre os galhos de uma árvore/arbusto (木 na base).",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "grama / folha vegetal", role: "semântico" },
      { symbol: "人", pinyin: "rén", meaningPt: "pessoa / telhado de colheita", role: "pictográfico" },
      { symbol: "木", pinyin: "mù", meaningPt: "árvore / arbusto de chá", role: "semântico" }
    ],
    commonExamples: [
      { word: "喝茶", pinyin: "hē chá", meaningPt: "beber chá" },
      { word: "绿茶", pinyin: "lǜchá", meaningPt: "chá verde" }
    ]
  },
  "馆": {
    char: "馆",
    pinyin: "guǎn",
    hskLevel: 1,
    isolatedMeaningPt: "estabelecimento / pavilhão / casa pública (restaurante, biblioteca, museu)",
    formationExplanationPt: "Composto fono-semântico: radical de comida/ospitalidade (饣) à esquerda + 官 (guān, 'edifício público/oficial') à direita dando o som e a ideia de salão.",
    components: [
      { symbol: "饣", pinyin: "shí", meaningPt: "comida / hospitalidade", role: "semântico" },
      { symbol: "官", pinyin: "guān", meaningPt: "salão oficial (dá o som guǎn)", role: "fonético" }
    ],
    commonExamples: [
      { word: "茶馆", pinyin: "cháguǎn", meaningPt: "casa de chá" },
      { word: "饭馆", pinyin: "fànguǎn", meaningPt: "restaurante" }
    ]
  },
  "店": {
    char: "店",
    pinyin: "diàn",
    hskLevel: 1,
    isolatedMeaningPt: "loja / comércio / pousada",
    formationExplanationPt: "Radical de edifício aberto/abrigo (广) cobrindo 占 (zhàn, 'ocupar um posto'), indicando um espaço comercial aberto à rua.",
    components: [
      { symbol: "广", pinyin: "guǎng", meaningPt: "edifício / teto com parede lateral", role: "semântico" },
      { symbol: "占", pinyin: "zhàn", meaningPt: "ocupar lugar (fonético)", role: "fonético" }
    ],
    commonExamples: [
      { word: "书店", pinyin: "shūdiàn", meaningPt: "livraria" },
      { word: "商店", pinyin: "shāngdiàn", meaningPt: "loja" }
    ]
  },
  "里": {
    char: "里",
    pinyin: "lǐ",
    hskLevel: 1,
    isolatedMeaningPt: "dentro / interior",
    formationExplanationPt: "União de campo cultivado (田) sobre a terra (土) — originalmente significava 'aldeia/interior onde se mora'.",
    components: [
      { symbol: "田", pinyin: "tián", meaningPt: "campo cultivado", role: "semântico" },
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / solo", role: "semântico" }
    ],
    commonExamples: [
      { word: "家里", pinyin: "jiālǐ", meaningPt: "dentro de casa" },
      { word: "这里", pinyin: "zhèlǐ", meaningPt: "aqui" }
    ]
  },
  "人": {
    char: "人",
    pinyin: "rén",
    hskLevel: 1,
    isolatedMeaningPt: "pessoa / ser humano",
    formationExplanationPt: "Pictograma de uma pessoa caminhando vista de perfil, apoiada sobre as duas pernas.",
    components: [
      { symbol: "人", pinyin: "rén", meaningPt: "figura humana bípede", role: "pictográfico" }
    ]
  },
  "不": {
    char: "不",
    pinyin: "bù",
    hskLevel: 1,
    isolatedMeaningPt: "não (negação para presente, futuro e estados habituais)",
    formationExplanationPt: "Originalmente o cálice de uma flor ou um pássaro voando em direção ao céu sem descer, passando a significar 'não'. Muda para 2º tom (bú) antes de palavras de 4º tom.",
    components: [
      { symbol: "一", pinyin: "yī", meaningPt: "limite superior / céu", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "不是", pinyin: "bú shì", meaningPt: "não é" },
      { word: "不多", pinyin: "bù duō", meaningPt: "não são muitos" }
    ]
  },
  "多": {
    char: "多",
    pinyin: "duō",
    hskLevel: 1,
    isolatedMeaningPt: "muito / muitos",
    formationExplanationPt: "Duplicação do caractere 夕 (noite / pedaço de carne em inscrições antigas): acumular um sobre o outro gera a ideia de 'muitos / abundância'.",
    components: [
      { symbol: "夕", pinyin: "xī", meaningPt: "noite / porção duplicada", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "很多", pinyin: "hěn duō", meaningPt: "muitos" },
      { word: "多少", pinyin: "duōshao", meaningPt: "quanto / quantos" }
    ]
  },
  "很": {
    char: "很",
    pinyin: "hěn",
    hskLevel: 1,
    isolatedMeaningPt: "muito (ou ligador neutro antes de adjetivos)",
    formationExplanationPt: "Radical de passo/caminho (彳) + 艮 (gèn, firme/olhar para trás). Na gramática chinesa, conecta o sujeito ao adjetivo (ex: 很安静 'é tranquilo').",
    components: [
      { symbol: "彳", pinyin: "chì", meaningPt: "passo / caminhar", role: "semântico" },
      { symbol: "艮", pinyin: "gèn", meaningPt: "firme (fonético)", role: "fonético" }
    ]
  },
  "安": {
    char: "安",
    pinyin: "ān",
    hskLevel: 2,
    isolatedMeaningPt: "paz / calmo / seguro",
    formationExplanationPt: "Ideograma clássico: uma mulher (女) abrigada em segurança debaixo do teto de uma casa (宀) → paz e tranquilidade.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "telhado de casa", role: "semântico" },
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher em repouso", role: "semântico" }
    ],
    commonExamples: [
      { word: "安静", pinyin: "ānjìng", meaningPt: "silencioso / tranquilo" },
      { word: "安全", pinyin: "ānquán", meaningPt: "seguro / segurança" }
    ]
  },
  "静": {
    char: "静",
    pinyin: "jìng",
    hskLevel: 2,
    isolatedMeaningPt: "silencioso / quieto / imóvel",
    formationExplanationPt: "Une 青 (qīng, 'verde-azulado puro da natureza') + 争 (zhēng, 'disputar'), evocando o estado em que toda agitação cessa e resta a clareza serena.",
    components: [
      { symbol: "青", pinyin: "qīng", meaningPt: "puro / verde-azulado", role: "semântico" },
      { symbol: "争", pinyin: "zhēng", meaningPt: "contenda que seaquieta (fonético)", role: "fonético" }
    ]
  },
  "他": {
    char: "他",
    pinyin: "tā",
    hskLevel: 1,
    isolatedMeaningPt: "ele",
    formationExplanationPt: "Radical de pessoa em pé (亻) à esquerda + 也 (yě, 'também/outro') à direita → 'aquela outra pessoa (masculino)'.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa (radical lateral)", role: "semântico" },
      { symbol: "也", pinyin: "yě", meaningPt: "outro / também", role: "estrutural" }
    ]
  },
  "她": {
    char: "她",
    pinyin: "tā",
    hskLevel: 1,
    isolatedMeaningPt: "ela",
    formationExplanationPt: "Radical de mulher (女) à esquerda + 也 (yě) à direita → pronome de terceira pessoa feminino.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher / feminino", role: "semântico" },
      { symbol: "也", pinyin: "yě", meaningPt: "outro / também", role: "estrutural" }
    ]
  },
  "坐": {
    char: "坐",
    pinyin: "zuò",
    hskLevel: 1,
    isolatedMeaningPt: "sentar-se / viajar de (transporte)",
    formationExplanationPt: "Ideograma visual: duas pessoas (人 + 人) sentadas frente a frente sobre a terra/chão (土).",
    components: [
      { symbol: "人", pinyin: "rén", meaningPt: "duas pessoas sentadas", role: "pictográfico" },
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / assento", role: "semântico" }
    ],
    commonExamples: [
      { word: "请坐", pinyin: "qǐng zuò", meaningPt: "por favor, sente-se" },
      { word: "坐车", pinyin: "zuò chē", meaningPt: "ir de carro/ônibus" }
    ]
  },
  "在": {
    char: "在",
    pinyin: "zài",
    hskLevel: 1,
    isolatedMeaningPt: "estar em (local) / em / indica ação em andamento",
    formationExplanationPt: "Combina a estrutura de força/mão (𠂇) com terra/chão (土), indicando 'estar presente em um lugar concreto'.",
    components: [
      { symbol: "𠂇", pinyin: "zuǒ", meaningPt: "mão / presença", role: "estrutural" },
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / lugar físico", role: "semântico" }
    ]
  },
  "桌": {
    char: "桌",
    pinyin: "zhuō",
    hskLevel: 1,
    isolatedMeaningPt: "mesa",
    formationExplanationPt: "Composto fono-semântico: 卓 (zhuó, 'alto/elevado') no topo dando o som e a ideia de superfície erguida + 木 (mù, 'madeira') na base.",
    components: [
      { symbol: "卓", pinyin: "zhuó", meaningPt: "elevado (dá o som zhuō)", role: "fonético" },
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / móvel", role: "semântico" }
    ],
    commonExamples: [
      { word: "桌子", pinyin: "zhuōzi", meaningPt: "mesa" }
    ]
  },
  "子": {
    char: "子",
    pinyin: "zi",
    hskLevel: 1,
    isolatedMeaningPt: "filho / criança / sufixo nominal (tom neutro)",
    formationExplanationPt: "Pictograma de um bebê envolto em mantas com os braços abertos. Como sufixo em 桌子 (mesa) ou 杯子 (copo), perde o tom (zi) para formar substantivos.",
    components: [
      { symbol: "子", pinyin: "zǐ", meaningPt: "criança / sufixo substantivador", role: "pictográfico" }
    ]
  },
  "旁": {
    char: "旁",
    pinyin: "páng",
    hskLevel: 2,
    isolatedMeaningPt: "lado / ao lado",
    formationExplanationPt: "Traz 立/冖 no topo e 方 (fāng, 'direção/quadrado') na base, indicando as bordas laterais de um espaço.",
    components: [
      { symbol: "方", pinyin: "fāng", meaningPt: "direção / lado (fonético)", role: "fonético" }
    ],
    commonExamples: [
      { word: "旁边", pinyin: "pángbiān", meaningPt: "ao lado" }
    ]
  },
  "边": {
    char: "边",
    pinyin: "biān",
    hskLevel: 1,
    isolatedMeaningPt: "lado / borda / margem",
    formationExplanationPt: "Une 力 (força/contorno) com o radical de caminhar/estrada (辶), indicando o limite ou lado por onde se anda.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / deslocamento", role: "semântico" },
      { symbol: "力", pinyin: "lì", meaningPt: "força / contorno", role: "estrutural" }
    ]
  },
  "要": {
    char: "要",
    pinyin: "yào",
    hskLevel: 1,
    isolatedMeaningPt: "querer / pedir (comida/bebida) / precisar / ir (futuro)",
    formationExplanationPt: "Originalmente mostrava duas mãos na cintura (腰) de uma figura feminina (女), evoluindo para 'o ponto central / desejar / pedir'.",
    components: [
      { symbol: "覀", pinyin: "xī", meaningPt: "mãos apoiadas / topo", role: "pictográfico" },
      { symbol: "女", pinyin: "nǚ", meaningPt: "figura central", role: "pictográfico" }
    ]
  },
  "杯": {
    char: "杯",
    pinyin: "bēi",
    hskLevel: 1,
    isolatedMeaningPt: "xícara / copo (classificador para bebidas)",
    formationExplanationPt: "Composto fono-semântico: 木 (madeira, material das taças antigas) à esquerda + 不 (bù, fonético antigo para bēi) à direita.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira (recipiente)", role: "semântico" },
      { symbol: "不", pinyin: "bù", meaningPt: "componente fonético (bēi)", role: "fonético" }
    ],
    commonExamples: [
      { word: "一杯茶", pinyin: "yì bēi chá", meaningPt: "uma xícara de chá" },
      { word: "杯子", pinyin: "bēizi", meaningPt: "copo / caneca" }
    ]
  },
  "热": {
    char: "热",
    pinyin: "rè",
    hskLevel: 1,
    isolatedMeaningPt: "quente / calor / aquecer",
    formationExplanationPt: "No topo traz 执 ('segurar com a mão') e na base o radical de fogo de quatro chamas (灬), ilustrando aquecer algo sobre as brasas.",
    components: [
      { symbol: "执", pinyin: "zhí", meaningPt: "segurar / manejar", role: "semântico" },
      { symbol: "灬", pinyin: "huǒ", meaningPt: "fogo / brasas (4 gotas de fogo)", role: "semântico" }
    ],
    commonExamples: [
      { word: "热茶", pinyin: "rè chá", meaningPt: "chá quente" },
      { word: "很热", pinyin: "hěn rè", meaningPt: "muito quente" }
    ]
  },
  "和": {
    char: "和",
    pinyin: "hé",
    hskLevel: 1,
    isolatedMeaningPt: "e (conecta substantivos) / com / harmonia",
    formationExplanationPt: "Espiga de cereal/grão (禾) à esquerda + boca (口) à direita: quando todos têm grãos para comer, há paz, união e harmonia ('e').",
    components: [
      { symbol: "禾", pinyin: "hé", meaningPt: "grão / cereal (fonético e semântico)", role: "semântico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" }
    ]
  },
  "本": {
    char: "本",
    pinyin: "běn",
    hskLevel: 1,
    isolatedMeaningPt: "classificador para livros e cadernos / raiz / origem",
    formationExplanationPt: "Indicativo (指事): uma árvore (木) com um traço horizontal marcando a base do tronco, apontando para a 'raiz / origem' — e, por extensão, um volume encadernado.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "árvore", role: "pictográfico" },
      { symbol: "一", pinyin: "yī", meaningPt: "marca na raiz da árvore", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "一本书", pinyin: "yì běn shū", meaningPt: "um livro" },
      { word: "日本", pinyin: "Rìběn", meaningPt: "Japão (origem do sol)" }
    ]
  },
  "书": {
    char: "书",
    pinyin: "shū",
    hskLevel: 1,
    isolatedMeaningPt: "livro / escrever",
    formationExplanationPt: "Forma simplificada cursiva de 書, que representava uma mão segurando um pincel vertical para registrar palavras.",
    components: [
      { symbol: "聿", pinyin: "yù", meaningPt: "pincel de escrita (simplificado)", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "看书", pinyin: "kàn shū", meaningPt: "ler um livro" },
      { word: "书店", pinyin: "shūdiàn", meaningPt: "livraria" }
    ]
  },
  "包": {
    char: "包",
    pinyin: "bāo",
    hskLevel: 1,
    isolatedMeaningPt: "bolsa / pacote / pãozinho recheado (baozi) / embrulhar",
    formationExplanationPt: "Pictograma de um contorno envolvente (勹) abrigando um embrião/conteúdo (巳) dentro → 'envolver / bolsa / pão recheado'.",
    components: [
      { symbol: "勹", pinyin: "bāo", meaningPt: "envolver / abraçar", role: "pictográfico" },
      { symbol: "巳", pinyin: "sì", meaningPt: "conteúdo interno", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "书包", pinyin: "shūbāo", meaningPt: "mochila escolar" },
      { word: "包子", pinyin: "bāozi", meaningPt: "pãozinho cozido no vapor" }
    ]
  },
  "拿": {
    char: "拿",
    pinyin: "ná",
    hskLevel: 1,
    isolatedMeaningPt: "pegar / segurar / trazer na mão",
    formationExplanationPt: "Ideograma transparente: 合 (hé, 'juntar/fechar') no topo + 手 (shǒu, 'mão') na base → fechar a mão para pegar algo.",
    components: [
      { symbol: "合", pinyin: "hé", meaningPt: "juntar / unir", role: "semântico" },
      { symbol: "手", pinyin: "shǒu", meaningPt: "mão", role: "semântico" }
    ]
  },
  "出": {
    char: "出",
    pinyin: "chū",
    hskLevel: 1,
    isolatedMeaningPt: "sair / tirar para fora",
    formationExplanationPt: "Originalmente mostrava um pé saindo de uma cavidade; hoje lembra um broto crescendo para fora de dois níveis de terra.",
    components: [
      { symbol: "山", pinyin: "shān", meaningPt: "broto / passo saindo da cavidade", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "拿出", pinyin: "náchū", meaningPt: "tirar para fora (da bolsa/bolso)" },
      { word: "出去", pinyin: "chūqù", meaningPt: "sair" }
    ]
  },
  "电": {
    char: "电",
    pinyin: "diàn",
    hskLevel: 1,
    isolatedMeaningPt: "eletricidade / raio / eletrônico",
    formationExplanationPt: "Pictograma de um relâmpago se estendendo para baixo a partir das nuvens (日/申 com cauda curvada). Na forma tradicional (電) traz 雨 (chuva) no topo.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "nuvem carregada", role: "pictográfico" },
      { symbol: "乚", pinyin: "yǐn", meaningPt: "cauda do relâmpago", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "电脑", pinyin: "diànnǎo", meaningPt: "computador (cérebro elétrico)" },
      { word: "电话", pinyin: "diànhuà", meaningPt: "telefone (fala elétrica)" },
      { word: "电影", pinyin: "diànyǐng", meaningPt: "filme (sombra elétrica)" }
    ]
  },
  "脑": {
    char: "脑",
    pinyin: "nǎo",
    hskLevel: 1,
    isolatedMeaningPt: "cérebro / mente / cabeça",
    formationExplanationPt: "Composto anatômico: radical 月 (肉 ròu, 'carne/órgão do corpo') à esquerda + 亠 e 凶 à direita representando a cabeça e a fontanela craniana.",
    components: [
      { symbol: "月 (肉)", pinyin: "ròu", meaningPt: "carne / órgão do corpo humano", role: "semântico" },
      { symbol: "亠", pinyin: "tóu", meaningPt: "topo da cabeça", role: "pictográfico" },
      { symbol: "凶", pinyin: "xiōng", meaningPt: "cavidade craniana", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "电脑", pinyin: "diànnǎo", meaningPt: "computador" }
    ]
  },
  "服": {
    char: "服",
    pinyin: "fú",
    hskLevel: 1,
    isolatedMeaningPt: "servir / roupa / adaptar-se",
    formationExplanationPt: "Originalmente mostrava um barco (舟, hoje escrito 月) e uma mão governando/servindo (卩+又).",
    components: [
      { symbol: "月 (舟)", pinyin: "zhōu", meaningPt: "barco / corpo", role: "semântico" },
      { symbol: "卩+又", pinyin: "fú", meaningPt: "pessoa ajoelhada e mão que serve", role: "semântico" }
    ],
    commonExamples: [
      { word: "服务员", pinyin: "fúwùyuán", meaningPt: "garçom / atendente" },
      { word: "衣服", pinyin: "yīfu", meaningPt: "roupa" }
    ]
  },
  "务": {
    char: "务",
    pinyin: "wù",
    hskLevel: 1,
    isolatedMeaningPt: "tarefa / serviço / assunto",
    formationExplanationPt: "Une 夂 (passo/ação) no topo com 力 (lì, 'força/esforço') na base → dedicar esforço a um serviço ou tarefa.",
    components: [
      { symbol: "夂", pinyin: "zhǐ", meaningPt: "ação / movimento", role: "estrutural" },
      { symbol: "力", pinyin: "lì", meaningPt: "força / trabalho", role: "semântico" }
    ]
  },
  "员": {
    char: "员",
    pinyin: "yuán",
    hskLevel: 1,
    isolatedMeaningPt: "membro / funcionário / profissional",
    formationExplanationPt: "Mostra uma abertura circular (口) sobre um caldeirão/concha de valor (贝 bèi), usado como sufixo para indicar quem exerce uma função.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "círculo / pessoa", role: "pictográfico" },
      { symbol: "贝", pinyin: "bèi", meaningPt: "concha / valor / ofício", role: "semântico" }
    ]
  },
  "走": {
    char: "走",
    pinyin: "zǒu",
    hskLevel: 1,
    isolatedMeaningPt: "caminhar / andar / ir embora",
    formationExplanationPt: "Ideograma dinâmico: uma pessoa balançando os braços sobre a terra (土) no topo + um pé (止) em movimento na base.",
    components: [
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / figura em movimento", role: "semântico" },
      { symbol: "止", pinyin: "zhǐ", meaningPt: "pé caminhando", role: "semântico" }
    ]
  },
  "过": {
    char: "过",
    pinyin: "guò",
    hskLevel: 1,
    isolatedMeaningPt: "passar / atravessar / partícula de experiência vivida",
    formationExplanationPt: "Une 寸 (cùn, 'mão/medida') com o radical de caminhar/deslocamento (辶) → passar por um caminho ou aproximar-se.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / estrada", role: "semântico" },
      { symbol: "寸", pinyin: "cùn", meaningPt: "mão / passo medido", role: "semântico" }
    ]
  },
  "来": {
    char: "来",
    pinyin: "lái",
    hskLevel: 1,
    isolatedMeaningPt: "vir (em direção a quem fala)",
    formationExplanationPt: "Originalmente o pictograma de uma planta de trigo trazida de terras distantes, passando a significar 'vir / chegar'.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "haste central da planta", role: "pictográfico" }
    ]
  },
  "笑": {
    char: "笑",
    pinyin: "xiào",
    hskLevel: 1,
    isolatedMeaningPt: "sorrir / rir",
    formationExplanationPt: "Poético ideograma chinês: bambu (竹) no topo + 夭 (yāo, 'inclinar-se suavemente como bambu ao vento') na base → o corpo e os olhos se curvando ao sorrir.",
    components: [
      { symbol: "⺮ (竹)", pinyin: "zhú", meaningPt: "bambu que se curva ao vento", role: "semântico" },
      { symbol: "夭", pinyin: "yāo", meaningPt: "curvar-se alegremente", role: "semântico" }
    ]
  },
  "着": {
    char: "着",
    pinyin: "zhe",
    hskLevel: 1,
    isolatedMeaningPt: "partícula de estado contínuo ('-ndo', ex: sorrindo, olhando)",
    formationExplanationPt: "Polifônico clássico: lido em tom neutro (zhe) logo após um verbo indica que a ação continua enquanto outra acontece (笑着说 = 'disse sorrindo').",
    components: [
      { symbol: "羊", pinyin: "yáng", meaningPt: "topo estrutural", role: "estrutural" },
      { symbol: "目", pinyin: "mù", meaningPt: "olho que permanece focado", role: "semântico" }
    ]
  },
  "说": {
    char: "说",
    pinyin: "shuō",
    hskLevel: 1,
    isolatedMeaningPt: "falar / dizer",
    formationExplanationPt: "Radical da fala/palavra (讠) à esquerda + 兑 (duì, 'trocar/expressar com alegria') à direita → expressar ideias em palavras.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavra", role: "semântico" },
      { symbol: "兑", pinyin: "duì", meaningPt: "expressar / trocar", role: "fonético" }
    ]
  },
  "先": {
    char: "先",
    pinyin: "xiān",
    hskLevel: 1,
    isolatedMeaningPt: "primeiro / antes / senhor (em 先生)",
    formationExplanationPt: "Mostra um pé/planta (之) avançando acima de uma pessoa (儿) → aquele que caminha à frente ('primeiro').",
    components: [
      { symbol: "土/之", pinyin: "zhī", meaningPt: "pé que avança à frente", role: "semântico" },
      { symbol: "儿", pinyin: "rén", meaningPt: "pessoa embaixo", role: "pictográfico" }
    ]
  },
  "生": {
    char: "生",
    pinyin: "shēng",
    hskLevel: 1,
    isolatedMeaningPt: "nascer / vida / estudante / cru",
    formationExplanationPt: "Pictograma de um broto de planta (丿+一) rompendo e crescendo vigorosamente acima do solo (土).",
    components: [
      { symbol: "丿", pinyin: "piě", meaningPt: "folha brotando", role: "pictográfico" },
      { symbol: "土", pinyin: "tǔ", meaningPt: "solo fértil", role: "semântico" }
    ]
  },
  "您": {
    char: "您",
    pinyin: "nín",
    hskLevel: 1,
    isolatedMeaningPt: "você / o senhor / a senhora (tratamento formal respeitoso)",
    formationExplanationPt: "Ideograma transparente de cortesia: coloca 'você' (你 nǐ) apoiado sobre o 'coração' (心 xīn) → tratar o interlocutor com respeito.",
    components: [
      { symbol: "你", pinyin: "nǐ", meaningPt: "você (semântico e fonético)", role: "semântico" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / respeito", role: "semântico" }
    ]
  },
  "请": {
    char: "请",
    pinyin: "qǐng",
    hskLevel: 1,
    isolatedMeaningPt: "por favor / convidar",
    formationExplanationPt: "Radical de palavra/fala (讠) à esquerda + 青 (qīng, 'puro/verde-azulado', dando o som qǐng) à direita → falar com polidez e pureza.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavra cortês", role: "semântico" },
      { symbol: "青", pinyin: "qīng", meaningPt: "puro (fonético qǐng)", role: "fonético" }
    ]
  },
  "用": {
    char: "用",
    pinyin: "yòng",
    hskLevel: 1,
    isolatedMeaningPt: "usar / servir-se / desfrutar (em 慢用)",
    formationExplanationPt: "Pictograma de um balde ou grade de madeira utilitária → 'utilizar / fazer uso de'.",
    components: [
      { symbol: "用", pinyin: "yòng", meaningPt: "utensílio de uso", role: "pictográfico" }
    ]
  },
  "喝": {
    char: "喝",
    pinyin: "hē",
    hskLevel: 1,
    isolatedMeaningPt: "beber / tomar (líquido)",
    formationExplanationPt: "Radical de boca (口) à esquerda indicando ação oral + 曷 (hé, fonético) à direita.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" },
      { symbol: "曷", pinyin: "hé", meaningPt: "componente fonético (hē)", role: "fonético" }
    ]
  },
  "口": {
    char: "口",
    pinyin: "kǒu",
    hskLevel: 1,
    isolatedMeaningPt: "boca / gole / mordida (classificador)",
    formationExplanationPt: "Pictograma direto do contorno de uma boca aberta. Como classificador (一口茶), significa 'um gole de chá'.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca aberta", role: "pictográfico" }
    ]
  },
  "觉": {
    char: "觉",
    pinyin: "jué",
    hskLevel: 1,
    isolatedMeaningPt: "sentir / achar (jué) | dormir (jiào)",
    formationExplanationPt: "No topo traz uma cobertura luminosa (𰃮) e na base 见 (jiàn, 'ver/perceber') → despertar a percepção ou sentir.",
    components: [
      { symbol: "见", pinyin: "jiàn", meaningPt: "ver / perceber", role: "semântico" }
    ]
  },
  "得": {
    char: "得",
    pinyin: "de",
    hskLevel: 1,
    isolatedMeaningPt: "partícula estrutural (de) / precisar (děi) / obter (dé)",
    formationExplanationPt: "Radical de passo (彳) + sol/concha e mão (寸). Em 觉得 (juéde) forma o verbo 'achar/sentir'.",
    components: [
      { symbol: "彳", pinyin: "chì", meaningPt: "passo / caminhar", role: "semântico" },
      { symbol: "寸", pinyin: "cùn", meaningPt: "mão que alcança", role: "semântico" }
    ]
  },
  "香": {
    char: "香",
    pinyin: "xiāng",
    hskLevel: 2,
    isolatedMeaningPt: "aromático / cheiroso / saboroso",
    formationExplanationPt: "Ideograma sensorial: cereal/grão maduro (禾) no topo + doce/boca apreciando (日/甘) na base → o aroma agradável da comida ou do chá quente.",
    components: [
      { symbol: "禾", pinyin: "hé", meaningPt: "grão / planta aromática", role: "semântico" },
      { symbol: "日 (甘)", pinyin: "gān", meaningPt: "doçura / paladar", role: "semântico" }
    ]
  },
  "这": {
    char: "这",
    pinyin: "zhè",
    hskLevel: 1,
    isolatedMeaningPt: "este / esta / isto",
    formationExplanationPt: "Une 文 (texto/marca) com o radical de caminhar/proximidade (辶) → o que está aqui perto.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "proximidade / passo", role: "semântico" },
      { symbol: "文", pinyin: "wén", meaningPt: "marca / traço", role: "estrutural" }
    ]
  },
  "时": {
    char: "时",
    pinyin: "shí",
    hskLevel: 1,
    isolatedMeaningPt: "tempo / hora / momento",
    formationExplanationPt: "O Sol (日) à esquerda marcando a passagem do dia + 寸 (cùn, 'medida/pulso') à direita → o tempo medido pelo movimento do sol.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol / ciclo diário", role: "semântico" },
      { symbol: "寸", pinyin: "cùn", meaningPt: "medida / pulso", role: "semântico" }
    ]
  },
  "候": {
    char: "候",
    pinyin: "hou",
    hskLevel: 1,
    isolatedMeaningPt: "momento / esperar / estação",
    formationExplanationPt: "Mostra uma pessoa (亻) observando uma flecha (矢) atingir o alvo → aguardar o momento exato (时候 = 'momento / quando').",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa que observa", role: "semântico" },
      { symbol: "矢", pinyin: "shǐ", meaningPt: "flecha / instante", role: "semântico" }
    ]
  },
  "看": {
    char: "看",
    pinyin: "kàn",
    hskLevel: 1,
    isolatedMeaningPt: "olhar / ver / ler",
    formationExplanationPt: "Um dos ideogramas mais visuais do chinês: uma mão (手, inclinada no topo) colocada como viseira acima do olho (目, na base) para enxergar ao longe.",
    components: [
      { symbol: "手", pinyin: "shǒu", meaningPt: "mão fazendo sombra na testa", role: "pictográfico" },
      { symbol: "目", pinyin: "mù", meaningPt: "olho", role: "pictográfico" }
    ]
  },
  "见": {
    char: "见",
    pinyin: "jiàn",
    hskLevel: 1,
    isolatedMeaningPt: "ver / perceber (resultado de olhar) / encontrar",
    formationExplanationPt: "Um grande olho (目) sobre duas pernas humanas (儿) → a percepção visual chegando até a pessoa (看见 = 'olhar e de fato avistar').",
    components: [
      { symbol: "目", pinyin: "mù", meaningPt: "olho aberto", role: "pictográfico" },
      { symbol: "儿", pinyin: "rén", meaningPt: "pessoa", role: "pictográfico" }
    ]
  },
  "门": {
    char: "门",
    pinyin: "mén",
    hskLevel: 1,
    isolatedMeaningPt: "porta / portão",
    formationExplanationPt: "Pictograma direto dos batentes de uma porta de duas folhas.",
    components: [
      { symbol: "门", pinyin: "mén", meaningPt: "batente da porta", role: "pictográfico" }
    ]
  },
  "外": {
    char: "外",
    pinyin: "wài",
    hskLevel: 1,
    isolatedMeaningPt: "fora / exterior",
    formationExplanationPt: "Une 夕 (noite) + 卜 (adivinhação): adivinhações feitas à noite ocorriam fora do protocolo habitual, passando a significar 'fora / exterior'.",
    components: [
      { symbol: "夕", pinyin: "xī", meaningPt: "noite", role: "semântico" },
      { symbol: "卜", pinyin: "bǔ", meaningPt: "sinal externo", role: "semântico" }
    ]
  },
  "小": {
    char: "小",
    pinyin: "xiǎo",
    hskLevel: 1,
    isolatedMeaningPt: "pequeno / jovem",
    formationExplanationPt: "Três pequenos grãos de areia ou gotas divididas ao meio, simbolizando algo miúdo.",
    components: [
      { symbol: "小", pinyin: "xiǎo", meaningPt: "três pequenos fragmentos", role: "pictográfico" }
    ]
  },
  "美": {
    char: "美",
    pinyin: "měi",
    hskLevel: 1,
    isolatedMeaningPt: "belo / bonito / beleza",
    formationExplanationPt: "Combina 羊 (yáng, 'carneiro/cabra') no topo com 大 (dà, 'grande') na base: na cultura antiga, um carneiro grande ou um adorno de plumas na cabeça simbolizava beleza e prosperidade.",
    components: [
      { symbol: "羊", pinyin: "yáng", meaningPt: "carneiro / adorno superior", role: "semântico" },
      { symbol: "大", pinyin: "dà", meaningPt: "grande / pessoa adornada", role: "semântico" }
    ]
  },
  "手": {
    char: "手",
    pinyin: "shǒu",
    hskLevel: 1,
    isolatedMeaningPt: "mão",
    formationExplanationPt: "Pictograma de uma mão aberta mostrando os cinco dedos e a linha do pulso.",
    components: [
      { symbol: "手", pinyin: "shǒu", meaningPt: "mão com dedos abertos", role: "pictográfico" }
    ]
  },
  "有": {
    char: "有",
    pinyin: "yǒu",
    hskLevel: 1,
    isolatedMeaningPt: "ter / haver / existir",
    formationExplanationPt: "Uma mão (𠂇) no topo segurando um pedaço de carne/lua (月) → possuir algo concreto ('ter').",
    components: [
      { symbol: "𠂇", pinyin: "zuǒ", meaningPt: "mão que segura", role: "pictográfico" },
      { symbol: "月 (肉)", pinyin: "ròu", meaningPt: "carne / posse valiosa", role: "semântico" }
    ]
  },
  "两": {
    char: "两",
    pinyin: "liǎng",
    hskLevel: 1,
    isolatedMeaningPt: "dois (usado obrigatoriamente antes de classificadores)",
    formationExplanationPt: "Mostra dois elementos simétricos (人 + 人) equilibrados sob uma balança ou canga → um par ('dois').",
    components: [
      { symbol: "一/冂", pinyin: "jiōng", meaningPt: "balança / moldura dupla", role: "pictográfico" },
      { symbol: "人", pinyin: "rén", meaningPt: "par simétrico", role: "pictográfico" }
    ]
  },
  "旧": {
    char: "旧",
    pinyin: "jiù",
    hskLevel: 2,
    isolatedMeaningPt: "usado / antigo / velho (para objetos, não pessoas)",
    formationExplanationPt: "Um traço vertical (丨) ao lado do Sol/dia (日) que já passou → algo que tem história e uso anterior.",
    components: [
      { symbol: "丨", pinyin: "gǔn", meaningPt: "tempo decorrido", role: "estrutural" },
      { symbol: "日", pinyin: "rì", meaningPt: "sol / dias passados", role: "semântico" }
    ]
  },
  "高": {
    char: "高",
    pinyin: "gāo",
    hskLevel: 1,
    isolatedMeaningPt: "alto / elevado (e em 高兴: feliz)",
    formationExplanationPt: "Pictograma de um pavilhão ou torre alta de dois andares com telhado pontiagudo e portão na base.",
    components: [
      { symbol: "亠", pinyin: "tóu", meaningPt: "telhado superior da torre", role: "pictográfico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "janelas e entrada da torre", role: "pictográfico" }
    ]
  },
  "兴": {
    char: "兴",
    pinyin: "xìng",
    hskLevel: 1,
    isolatedMeaningPt: "ânimo / entusiasmo / erguer",
    formationExplanationPt: "Várias mãos erguendo juntas um objeto ao alto → entusiasmo e alegria coletiva (高兴 gāoxìng = 'espírito elevado → feliz').",
    components: [
      { symbol: "八", pinyin: "bā", meaningPt: "mãos que apoiam na base", role: "pictográfico" }
    ]
  },
  "叫": {
    char: "叫",
    pinyin: "jiào",
    hskLevel: 1,
    isolatedMeaningPt: "chamar / chamar-se / gritar",
    formationExplanationPt: "Radical de boca (口) à esquerda + 丩 (jiū, fonético que lembra som projetado) à direita.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca que chama", role: "semântico" },
      { symbol: "丩", pinyin: "jiū", meaningPt: "som projetado (fonético)", role: "fonético" }
    ]
  },
  "找": {
    char: "找",
    pinyin: "zhǎo",
    hskLevel: 1,
    isolatedMeaningPt: "procurar / buscar / dar troco",
    formationExplanationPt: "Radical de mão (扌) à esquerda + 戈 (gē, alabarda/instrumento) à direita → estender a mão em busca de alguém ou algo.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão em busca", role: "semântico" },
      { symbol: "戈", pinyin: "gē", meaningPt: "alcance / busca", role: "estrutural" }
    ]
  },
  "久": {
    char: "久",
    pinyin: "jiǔ",
    hskLevel: 1,
    isolatedMeaningPt: "muito tempo / longa duração",
    formationExplanationPt: "Figura inclinada com um apoio atrás das pernas, indicando permanecer em um estado por longo tempo (好久 = 'há muito tempo').",
    components: [
      { symbol: "久", pinyin: "jiǔ", meaningPt: "duração prolongada", role: "pictográfico" }
    ]
  },
  "好": {
    char: "好",
    pinyin: "hǎo",
    hskLevel: 1,
    isolatedMeaningPt: "bom / bem / muito (antes de 久/多)",
    formationExplanationPt: "Ideograma clássico de afeto e bem-estar: mulher/mãe (女) à esquerda junto de seu filho/criança (子) à direita → 'bom / harmonia'.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher / mãe", role: "semântico" },
      { symbol: "子", pinyin: "zǐ", meaningPt: "filho / criança", role: "semântico" }
    ]
  },
  "下": {
    char: "下",
    pinyin: "xià",
    hskLevel: 1,
    isolatedMeaningPt: "embaixo / descer / cair (chuva) / próximo",
    formationExplanationPt: "Indicativo oposto a 上: um traço vertical apontando para baixo a partir de uma linha horizontal superior.",
    components: [
      { symbol: "一", pinyin: "yī", meaningPt: "linha base superior", role: "pictográfico" },
      { symbol: "卜", pinyin: "bǔ", meaningPt: "marcador apontando para baixo", role: "pictográfico" }
    ]
  },
  "雨": {
    char: "雨",
    pinyin: "yǔ",
    hskLevel: 1,
    isolatedMeaningPt: "chuva",
    formationExplanationPt: "Pictograma cristalino: o céu (一) e a nuvem (冂) com quatro gotas de água caindo lá dentro.",
    components: [
      { symbol: "雨", pinyin: "yǔ", meaningPt: "gotas caindo da nuvem", role: "pictográfico" }
    ]
  },
  "买": {
    char: "买",
    pinyin: "mǎi",
    hskLevel: 1,
    isolatedMeaningPt: "comprar",
    formationExplanationPt: "Derivado de 買 (rede que recolhe + concha de dinheiro 贝): adquirir mercadorias.",
    components: [
      { symbol: "乛", pinyin: "wǎng", meaningPt: "recolher / adquirir", role: "semântico" },
      { symbol: "头", pinyin: "tóu", meaningPt: "base derivada de 贝 (moeda)", role: "semântico" }
    ]
  },
  "送": {
    char: "送",
    pinyin: "sòng",
    hskLevel: 2,
    isolatedMeaningPt: "presentear / entregar / acompanhar alguém",
    formationExplanationPt: "Une 关 (segurar com as duas mãos) com o radical de caminhar (辶) → levar algo até outra pessoa como presente.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / levar até", role: "semântico" },
      { symbol: "关", pinyin: "guān", meaningPt: "oferecer com as mãos", role: "semântico" }
    ]
  },
  "给": {
    char: "给",
    pinyin: "gěi",
    hskLevel: 1,
    isolatedMeaningPt: "dar / para (destinatário)",
    formationExplanationPt: "Radical de fio de seda (纟, ligar/conectar) à esquerda + 合 (hé, 'juntar/unir') à direita → entregar algo conectando quem dá e quem recebe.",
    components: [
      { symbol: "纟", pinyin: "sī", meaningPt: "fio de seda / conexão", role: "semântico" },
      { symbol: "合", pinyin: "hé", meaningPt: "unir / entregar", role: "semântico" }
    ]
  },
  "你": {
    char: "你",
    pinyin: "nǐ",
    hskLevel: 1,
    isolatedMeaningPt: "você / tu",
    formationExplanationPt: "Radical de pessoa (亻) à esquerda + 尔 (ěr, 'tu' em chinês clássico) à direita.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "尔", pinyin: "ěr", meaningPt: "tu (fonético e histórico)", role: "fonético" }
    ]
  },
  "我": {
    char: "我",
    pinyin: "wǒ",
    hskLevel: 1,
    isolatedMeaningPt: "eu / me",
    formationExplanationPt: "Combina的手 (mão) à esquerda segurando uma alabarda (戈) à direita, usado desde as inscrições em ossos oraculares como pronome de 1ª pessoa ('eu').",
    components: [
      { symbol: "手", pinyin: "shǒu", meaningPt: "mão", role: "pictográfico" },
      { symbol: "戈", pinyin: "gē", meaningPt: "lança / afirmação do eu", role: "pictográfico" }
    ]
  },
  "们": {
    char: "们",
    pinyin: "men",
    hskLevel: 1,
    isolatedMeaningPt: "sufixo de plural para pronomes e pessoas (我们 = nós)",
    formationExplanationPt: "Radical de pessoa (亻) à esquerda + 门 (mén, 'porta', dando o som men) à direita.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoas (plural)", role: "semântico" },
      { symbol: "门", pinyin: "mén", meaningPt: "porta (fonético men)", role: "fonético" }
    ]
  },
  "起": {
    char: "起",
    pinyin: "qǐ",
    hskLevel: 1,
    isolatedMeaningPt: "levantar-se / começar (e em 一起: juntos)",
    formationExplanationPt: "Radical de caminhar/correr (走) + 己 (jǐ, 'si mesmo') → erguer o próprio corpo e pôr-se em movimento.",
    components: [
      { symbol: "走", pinyin: "zǒu", meaningPt: "caminhar / erguer-se", role: "semântico" },
      { symbol: "己", pinyin: "jǐ", meaningPt: "si mesmo (fonético)", role: "fonético" }
    ]
  },
  "汉": {
    char: "汉",
    pinyin: "hàn",
    hskLevel: 1,
    isolatedMeaningPt: "etnia Han / chinês (língua e escrita)",
    formationExplanationPt: "Radical de água de 3 gotas (氵) à esquerda referindo-se ao histórico Rio Han (汉水), berço da dinastia Han que deu nome à língua chinesa (汉语) e aos caracteres (汉字).",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água (Rio Han)", role: "semântico" },
      { symbol: "又", pinyin: "yòu", meaningPt: "forma simplificada fonética", role: "estrutural" }
    ]
  },
  "字": {
    char: "字",
    pinyin: "zì",
    hskLevel: 1,
    isolatedMeaningPt: "caractere / letra / palavra escrita",
    formationExplanationPt: "Uma criança (子) sob um teto (宀): originalmente significava 'criar/multiplicar', e passou a designar os caracteres que se multiplicam a partir de radicais básicos.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "telhado / abrigo", role: "semântico" },
      { symbol: "子", pinyin: "zǐ", meaningPt: "criança / criação (fonético zì)", role: "fonético" }
    ]
  },
  "故": {
    char: "故",
    pinyin: "gù",
    hskLevel: 2,
    isolatedMeaningPt: "antigo / passado / causa (em 故事: história)",
    formationExplanationPt: "Une 古 (gǔ, 'antigo', dez gerações de tradição oral) à esquerda + 攵 (ação) à direita → fatos que aconteceram no passado.",
    components: [
      { symbol: "古", pinyin: "gǔ", meaningPt: "antigo (dez 十 bocas 口)", role: "semântico" },
      { symbol: "攵", pinyin: "pū", meaningPt: "ação / transmissão", role: "semântico" }
    ]
  },
  "事": {
    char: "事",
    pinyin: "shì",
    hskLevel: 1,
    isolatedMeaningPt: "assunto / acontecimento / coisa",
    formationExplanationPt: "Mostra uma mão (彐) segurando um estandarte ou registro vertical → um fato ou acontecimento registrado (故事 gùshi = 'acontecimento antigo → história').",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "relato / registro", role: "semântico" },
      { symbol: "彐", pinyin: "jì", meaningPt: "mão que registra", role: "pictográfico" }
    ]
  },
  "真": {
    char: "真",
    pinyin: "zhēn",
    hskLevel: 1,
    isolatedMeaningPt: "verdadeiro / realmente / muito (exclamativo)",
    formationExplanationPt: "Representa um olhar atento (目) sobre um tripé firme (具) → aquilo que é autêntico e real.",
    components: [
      { symbol: "十", pinyin: "shí", meaningPt: "prumo / retidão", role: "semântico" },
      { symbol: "目", pinyin: "mù", meaningPt: "olho que verifica a verdade", role: "semântico" }
    ]
  },
  "意": {
    char: "意",
    pinyin: "yì",
    hskLevel: 2,
    isolatedMeaningPt: "significado / ideia / intenção",
    formationExplanationPt: "Joia etimológica: 音 (yīn, 'som/voz') no topo + 心 (xīn, 'coração/mente') na base → 'o som que nasce dentro do coração' = ideia / significado.",
    components: [
      { symbol: "音", pinyin: "yīn", meaningPt: "som / palavra interior", role: "semântico" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / mente", role: "semântico" }
    ]
  },
  "思": {
    char: "思",
    pinyin: "si",
    hskLevel: 2,
    isolatedMeaningPt: "pensar / pensamento / refletir",
    formationExplanationPt: "Une 田 (tián, originalmente o crânio/cérebro) no topo + 心 (xīn, 'coração') na base → para a cultura chinesa, pensar une mente e coração (有意思 = 'tem significado/graça → interessante').",
    components: [
      { symbol: "田", pinyin: "tián", meaningPt: "cabeça / campo mental", role: "semântico" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / sentimento", role: "semântico" }
    ]
  },
  "晚": {
    char: "晚",
    pinyin: "wǎn",
    hskLevel: 1,
    isolatedMeaningPt: "noite / tarde (no horário)",
    formationExplanationPt: "Sol (日) à esquerda + 免 (miǎn, 'retirar-se', dando também o som wǎn) à direita → quando o sol se retira e chega o entardecer/noite.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol / tempo do dia", role: "semântico" },
      { symbol: "免", pinyin: "miǎn", meaningPt: "retirar-se (fonético)", role: "fonético" }
    ]
  },
  "车": {
    char: "车",
    pinyin: "chē",
    hskLevel: 1,
    isolatedMeaningPt: "veículo / carro / trem",
    formationExplanationPt: "Pictograma de uma carruagem vista de cima, mostrando o eixo central e as rodas.",
    components: [
      { symbol: "车", pinyin: "chē", meaningPt: "eixo e roda de veículo", role: "pictográfico" }
    ]
  },
  "站": {
    char: "站",
    pinyin: "zhàn",
    hskLevel: 1,
    isolatedMeaningPt: "estação / parada / ficar em pé",
    formationExplanationPt: "Radical de ficar em pé (立 lì) à esquerda + 占 (zhàn, 'ocupar um ponto', dando o som zhàn) à direita → ponto de parada ou estação.",
    components: [
      { symbol: "立", pinyin: "lì", meaningPt: "ficar em pé / parar", role: "semântico" },
      { symbol: "占", pinyin: "zhàn", meaningPt: "ponto fixo (fonético zhàn)", role: "fonético" }
    ]
  },
  "火": {
    char: "火",
    pinyin: "huǒ",
    hskLevel: 1,
    isolatedMeaningPt: "fogo",
    formationExplanationPt: "Pictograma de uma fogueira com uma chama central alta e duas fagulhas laterais.",
    components: [
      { symbol: "火", pinyin: "huǒ", meaningPt: "chamas de fogo", role: "pictográfico" }
    ]
  },
  "票": {
    char: "票",
    pinyin: "piào",
    hskLevel: 2,
    isolatedMeaningPt: "bilhete / passagem / ingresso",
    formationExplanationPt: "Originalmente fagulhas leves subindo do fogo (西 + 示), passando a designar cédulas e bilhetes de papel leve.",
    components: [
      { symbol: "覀", pinyin: "xī", meaningPt: "topo do bilhete", role: "estrutural" },
      { symbol: "示", pinyin: "shì", meaningPt: "sinal / comprovante", role: "semântico" }
    ]
  },
  "红": {
    char: "红",
    pinyin: "hóng",
    hskLevel: 1,
    isolatedMeaningPt: "vermelho (cor da sorte na China) / chá preto (红茶)",
    formationExplanationPt: "Radical de fio de seda (纟) à esquerda + 工 (gōng, fonético) à direita → tecido de seda tingido de vermelho.",
    components: [
      { symbol: "纟", pinyin: "sī", meaningPt: "seda / tecido tingido", role: "semântico" },
      { symbol: "工", pinyin: "gōng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "色": {
    char: "色",
    pinyin: "sè",
    hskLevel: 1,
    isolatedMeaningPt: "cor / aspecto / expressão",
    formationExplanationPt: "Mostra uma pessoa inclinada sobre outra, refletindo a cor do rosto e, por extensão, qualquer cor (颜色).",
    components: [
      { symbol: "巴", pinyin: "bā", meaningPt: "contorno visual", role: "pictográfico" }
    ]
  },
  "灯": {
    char: "灯",
    pinyin: "dēng",
    hskLevel: 2,
    isolatedMeaningPt: "lâmpada / lanterna / luz",
    formationExplanationPt: "Composto fono-semântico perfeito: 火 (huǒ, 'fogo/luz') à esquerda + 丁 (dīng, dando o som dēng e o formato de suporte) à direita.",
    components: [
      { symbol: "火", pinyin: "huǒ", meaningPt: "fogo / chama luminosa", role: "semântico" },
      { symbol: "丁", pinyin: "dīng", meaningPt: "suporte / prego (fonético dēng)", role: "fonético" }
    ]
  },
  "笼": {
    char: "笼",
    pinyin: "lóng",
    hskLevel: 3,
    isolatedMeaningPt: "cesto / gaiola / lanterna de bambu (em 灯笼)",
    formationExplanationPt: "Radical de bambu (⺮) no topo indicando a armação trançada + 龙 (lóng, 'dragão', dando o som lóng) na base.",
    components: [
      { symbol: "⺮ (竹)", pinyin: "zhú", meaningPt: "bambu trançado", role: "semântico" },
      { symbol: "龙", pinyin: "lóng", meaningPt: "dragão (fonético lóng)", role: "fonético" }
    ]
  },
  "街": {
    char: "街",
    pinyin: "jiē",
    hskLevel: 2,
    isolatedMeaningPt: "rua / avenida comercial",
    formationExplanationPt: "O caractere 行 (xíng, 'encruzilhada/andar', dividido nas laterais 彳 e 亍) envolvendo 圭 (guī, 'terra batida') no centro → rua pavimentada da cidade.",
    components: [
      { symbol: "行 (彳+亍)", pinyin: "xíng", meaningPt: "encruzilhada / avenida", role: "semântico" },
      { symbol: "圭", pinyin: "guī", meaningPt: "solo / pavimento de terra", role: "semântico" }
    ]
  },
  "老": {
    char: "老",
    pinyin: "lǎo",
    hskLevel: 1,
    isolatedMeaningPt: "velho / antigo / experiente / respeitável",
    formationExplanationPt: "Pictograma de uma pessoa idosa de cabelos longos e costas curvadas apoiada em um cajado.",
    components: [
      { symbol: "耂", pinyin: "lǎo", meaningPt: "idoso de cabelos longos", role: "pictográfico" },
      { symbol: "匕", pinyin: "bǐ", meaningPt: "apoio / cajado", role: "pictográfico" }
    ]
  },
  "师": {
    char: "师",
    pinyin: "shī",
    hskLevel: 1,
    isolatedMeaningPt: "mestre / professor",
    formationExplanationPt: "Representa uma colina/insígnia de comando à esquerda e um estandarte (巾) à direita → aquele que guia e ensina (老师 = professor).",
    components: [
      { symbol: "巾", pinyin: "jīn", meaningPt: "estandarte / modelo a seguir", role: "semântico" }
    ]
  },
  "猫": {
    char: "猫",
    pinyin: "māo",
    hskLevel: 1,
    isolatedMeaningPt: "gato",
    formationExplanationPt: "Composto fono-semântico delicioso: radical de animal quadrúpede (犭) à esquerda + 苗 (miáo, 'broto no campo', que imita o miado 'miao!' do gato) à direita.",
    components: [
      { symbol: "犭", pinyin: "quǎn", meaningPt: "animal mamífero/quadrúpede", role: "semântico" },
      { symbol: "苗", pinyin: "miáo", meaningPt: "broto (onomatopeia do miado māo/miáo)", role: "fonético" }
    ]
  },
  "只": {
    char: "只",
    pinyin: "zhī",
    hskLevel: 2,
    isolatedMeaningPt: "classificador para animais pequenos (gatos, pássaros) / apenas (zhǐ)",
    formationExplanationPt: "Originalmente mostrava um único pássaro na mão, tornando-se o classificador padrão para animais como gatos (一只猫).",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "corpo do pequeno animal", role: "pictográfico" },
      { symbol: "八", pinyin: "bā", meaningPt: "patas / asas", role: "pictográfico" }
    ]
  },
  "睡": {
    char: "睡",
    pinyin: "shuì",
    hskLevel: 1,
    isolatedMeaningPt: "dormir",
    formationExplanationPt: "Ideograma fono-semântico: 目 (mù, 'olho') à esquerda + 垂 (chuí, 'pender/cair pesadamente') à direita → quando as pálpebras dos olhos pesam e se fecham = dormir.",
    components: [
      { symbol: "目", pinyin: "mù", meaningPt: "olho / pálpebra", role: "semântico" },
      { symbol: "垂", pinyin: "chuí", meaningPt: "pender / pesar para baixo", role: "semântico" }
    ]
  },
  "椅子": {
    char: "椅",
    pinyin: "yǐ",
    hskLevel: 2,
    isolatedMeaningPt: "cadeira",
    formationExplanationPt: "Radical de madeira (木) à esquerda + 奇 (qí/yī, 'apoiar-se') à direita → móvel de madeira com encosto para se apoiar.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira", role: "semântico" },
      { symbol: "奇", pinyin: "qí", meaningPt: "apoiar-se (fonético)", role: "fonético" }
    ]
  },
  "椅": {
    char: "椅",
    pinyin: "yǐ",
    hskLevel: 2,
    isolatedMeaningPt: "cadeira",
    formationExplanationPt: "Radical de madeira (木) à esquerda + 奇 (apoiar-se) à direita → móvel de madeira com encosto.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / móvel", role: "semântico" },
      { symbol: "奇", pinyin: "qí", meaningPt: "apoiar-se (fonético yǐ)", role: "fonético" }
    ]
  },
  "山": {
    char: "山",
    pinyin: "shān",
    hskLevel: 1,
    isolatedMeaningPt: "montanha / colina",
    formationExplanationPt: "Pictograma puro de uma cadeia montanhosa com três picos, sendo o pico central mais elevado.",
    components: [
      { symbol: "山", pinyin: "shān", meaningPt: "três picos de montanha", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "高山", pinyin: "gāoshān", meaningPt: "montanha alta" },
      { word: "山上", pinyin: "shān shàng", meaningPt: "no alto da montanha" }
    ]
  },
  "心": {
    char: "心",
    pinyin: "xīn",
    hskLevel: 1,
    isolatedMeaningPt: "coração / mente / espírito / interior",
    formationExplanationPt: "Pictograma anatômico estilizado do coração humano com suas câmaras e artérias superiores. Na filosofia chinesa, 心 une razão e emoção (coração-mente).",
    components: [
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / mente", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "心里", pinyin: "xīnlǐ", meaningPt: "no coração / por dentro" },
      { word: "小心", pinyin: "xiǎoxīn", meaningPt: "ter cuidado" }
    ]
  },
  "怕": {
    char: "怕",
    pinyin: "pà",
    hskLevel: 2,
    isolatedMeaningPt: "temer / ter medo",
    formationExplanationPt: "Composto fono-semântico expressivo: radical de coração vertical (忄) à esquerda + 白 (bái, 'branco/pálido', dando também a pista sonora pà/bó) à direita → quando o coração faz o rosto ficar pálido de susto = sentir medo.",
    components: [
      { symbol: "忄 (心)", pinyin: "xīn", meaningPt: "coração / emoção", role: "semântico" },
      { symbol: "白", pinyin: "bái", meaningPt: "branco / pálido (fonético e imagético)", role: "fonético" }
    ],
    commonExamples: [
      { word: "害怕", pinyin: "hàipà", meaningPt: "ter medo / temer" },
      { word: "不怕", pinyin: "bú pà", meaningPt: "não ter medo" }
    ]
  },
  "害": {
    char: "害",
    pinyin: "hài",
    hskLevel: 2,
    isolatedMeaningPt: "dano / mal / recear (em 害怕: sentir medo)",
    formationExplanationPt: "Mostra um teto (宀) com hastes de bloqueio (丰) sobre uma boca (口) → vulnerabilidade ou receio de sofrer algum mal.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / abrigo", role: "semântico" },
      { symbol: "丰", pinyin: "fēng", meaningPt: "bloqueio / perturbação", role: "semântico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / fala", role: "semântico" }
    ],
    commonExamples: [
      { word: "害怕", pinyin: "hàipà", meaningPt: "sentir medo" }
    ]
  },
  "勇": {
    char: "勇",
    pinyin: "yǒng",
    hskLevel: 3,
    isolatedMeaningPt: "corajoso / bravo / destemido",
    formationExplanationPt: "Composto fono-semântico: 甬 (yǒng, 'brotar/avançar por um caminho', dando o som yǒng) no topo + 力 (lì, 'força/vigor') na base → a força interior que impulsiona alguém a avançar.",
    components: [
      { symbol: "甬", pinyin: "yǒng", meaningPt: "brotar / caminho à frente (fonético yǒng)", role: "fonético" },
      { symbol: "力", pinyin: "lì", meaningPt: "força / vigor", role: "semântico" }
    ],
    commonExamples: [
      { word: "勇气", pinyin: "yǒngqì", meaningPt: "coragem / bravura" },
      { word: "勇敢", pinyin: "yǒnggǎn", meaningPt: "corajoso" }
    ]
  },
  "气": {
    char: "气",
    pinyin: "qì",
    hskLevel: 1,
    isolatedMeaningPt: "ar / sopro vital / energia / espírito (Qi)",
    formationExplanationPt: "Pictograma de três camadas de vapor ou nuvens subindo para o céu. Na filosofia chinesa, 气 (Qi) é a energia vital que anima o corpo e a alma (勇气 = 'energia da bravura → coragem').",
    components: [
      { symbol: "气", pinyin: "qì", meaningPt: "vapor / sopro vital", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "天气", pinyin: "tiānqì", meaningPt: "clima / tempo" },
      { word: "勇气", pinyin: "yǒngqì", meaningPt: "coragem" }
    ]
  },
  "敢": {
    char: "敢",
    pinyin: "gǎn",
    hskLevel: 3,
    isolatedMeaningPt: "ousar / atrever-se / ter coragem de agir",
    formationExplanationPt: "Mostra uma mão em ação decidida (攵) enfrentando um obstáculo/javali à esquerda → ter a ousadia de agir diante do perigo.",
    components: [
      { symbol: "耳", pinyin: "ěr", meaningPt: "enfrentar de frente", role: "estrutural" },
      { symbol: "攵", pinyin: "pū", meaningPt: "mão que age com firmeza", role: "semântico" }
    ],
    commonExamples: [
      { word: "勇敢", pinyin: "yǒnggǎn", meaningPt: "corajoso / valente" }
    ]
  },
  "石": {
    char: "石",
    pinyin: "shí",
    hskLevel: 2,
    isolatedMeaningPt: "pedra / rocha",
    formationExplanationPt: "Pictograma de um penhasco rochoso (厂) com um bloco de pedra (口) desprendido na base.",
    components: [
      { symbol: "厂", pinyin: "hǎn", meaningPt: "encosta de penhasco", role: "pictográfico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "bloco de rocha", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "石头", pinyin: "shítou", meaningPt: "pedra" }
    ]
  },
  "头": {
    char: "头",
    pinyin: "tóu",
    hskLevel: 1,
    isolatedMeaningPt: "cabeça / topo / sufixo nominal para objetos sólidos (石头 = pedra)",
    formationExplanationPt: "Derivado de 頭 (cabeça humana): em palavras como 石头 (shítou, 'pedra') e 木头 (mùtou, 'madeira'), funciona como sufixo nominal em tom neutro.",
    components: [
      { symbol: "丶", pinyin: "zhǔ", meaningPt: "topo / cabelos", role: "pictográfico" },
      { symbol: "大", pinyin: "dà", meaningPt: "figura humana", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "石头", pinyin: "shítou", meaningPt: "pedra" }
    ]
  },
  "冷": {
    char: "冷",
    pinyin: "lěng",
    hskLevel: 1,
    isolatedMeaningPt: "frio / gelado",
    formationExplanationPt: "Composto fono-semântico: radical de gelo de duas gotas (冫) à esquerda + 令 (lìng, dando o som lěng) à direita → temperatura fria.",
    components: [
      { symbol: "冫", pinyin: "bīng", meaningPt: "cristal de gelo / frio", role: "semântico" },
      { symbol: "令", pinyin: "lìng", meaningPt: "componente fonético (lěng)", role: "fonético" }
    ],
    commonExamples: [
      { word: "很冷", pinyin: "hěn lěng", meaningPt: "muito frio" }
    ]
  },
  "雪": {
    char: "雪",
    pinyin: "xuě",
    hskLevel: 2,
    isolatedMeaningPt: "neve",
    formationExplanationPt: "Ideograma poético: chuva que cai do céu (雨 no topo) e que pode ser varrida com a mão/vassoura (彐 na base) porque é sólida e branca = neve.",
    components: [
      { symbol: "雨", pinyin: "yǔ", meaningPt: "chuva / precipitação das nuvens", role: "semântico" },
      { symbol: "彐", pinyin: "jì", meaningPt: "mão / vassoura que limpa a neve", role: "semântico" }
    ],
    commonExamples: [
      { word: "下雪", pinyin: "xiàxuě", meaningPt: "nevar" },
      { word: "白雪", pinyin: "báixuě", meaningPt: "neve branca" }
    ]
  },
  "路": {
    char: "路",
    pinyin: "lù",
    hskLevel: 1,
    isolatedMeaningPt: "caminho / estrada / jornada",
    formationExplanationPt: "Radical de pé (⻊/足) à esquerda + 各 (gè, 'cada um seguindo seu rumo') à direita → o caminho percorrido pelos pés.",
    components: [
      { symbol: "⻊ (足)", pinyin: "zú", meaningPt: "pé / caminhar", role: "semântico" },
      { symbol: "各", pinyin: "gè", meaningPt: "ir / deslocar-se (fonético)", role: "fonético" }
    ],
    commonExamples: [
      { word: "山路", pinyin: "shānlù", meaningPt: "caminho da montanha" },
      { word: "走路", pinyin: "zǒulù", meaningPt: "caminhar / andar" }
    ]
  },
  "住": {
    char: "住",
    pinyin: "zhù",
    hskLevel: 1,
    isolatedMeaningPt: "morar / habitar / parar firme",
    formationExplanationPt: "Radical de pessoa (亻) à esquerda + 主 (zhǔ, 'anfitrião/lamparina fixa', dando o som zhù) à direita → o lugar onde uma pessoa permanece e habita.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "主", pinyin: "zhǔ", meaningPt: "permanecer / dono (fonético zhù)", role: "fonético" }
    ],
    commonExamples: [
      { word: "住在", pinyin: "zhù zài", meaningPt: "morar em" }
    ]
  },
  "但": {
    char: "但",
    pinyin: "dàn",
    hskLevel: 2,
    isolatedMeaningPt: "mas / porém (em 但是)",
    formationExplanationPt: "Radical de pessoa (亻) à esquerda + 旦 (dàn, 'sol nascendo no horizonte', dando o som dàn) à direita.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "旦", pinyin: "dàn", meaningPt: "alvorada (fonético dàn)", role: "fonético" }
    ],
    commonExamples: [
      { word: "但是", pinyin: "dànshì", meaningPt: "mas / porém / contudo" }
    ]
  },
  "每": {
    char: "每",
    pinyin: "měi",
    hskLevel: 2,
    isolatedMeaningPt: "cada / todo",
    formationExplanationPt: "Originalmente mostrava uma planta brotando incessantemente sobre uma mãe (母) → repetição constante: 'cada / toda vez'.",
    components: [
      { symbol: "𠂉", pinyin: "tóu", meaningPt: "broto que se renova", role: "pictográfico" },
      { symbol: "母", pinyin: "mǔ", meaningPt: "mãe / origem (fonético)", role: "fonético" }
    ],
    commonExamples: [
      { word: "每天", pinyin: "měitiān", meaningPt: "todos os dias" },
      { word: "每次", pinyin: "měi cì", meaningPt: "toda vez / cada vez" }
    ]
  },
  "次": {
    char: "次",
    pinyin: "cì",
    hskLevel: 1,
    isolatedMeaningPt: "vez (classificador de frequência) / seguinte",
    formationExplanationPt: "Mostra duas marcas (冫) + pessoa respirando em sequência (欠) → ordem de acontecimentos ou número de vezes (一次 = uma vez, 每次 = toda vez).",
    components: [
      { symbol: "冫", pinyin: "èr", meaningPt: "sequência / repetição", role: "semântico" },
      { symbol: "欠", pinyin: "qiàn", meaningPt: "pessoa / sopro em sequência", role: "semântico" }
    ],
    commonExamples: [
      { word: "每次", pinyin: "měi cì", meaningPt: "toda vez" },
      { word: "第一次", pinyin: "dì yī cì", meaningPt: "primeira vez" }
    ]
  },
  "前": {
    char: "前",
    pinyin: "qián",
    hskLevel: 1,
    isolatedMeaningPt: "frente / adiante / antes",
    formationExplanationPt: "Originalmente mostrava um pé avançando sobre um barco → seguir em frente (往前走 = caminhar para a frente).",
    components: [
      { symbol: "月", pinyin: "zhōu", meaningPt: "embarcação que avança", role: "semântico" },
      { symbol: "刂", pinyin: "dāo", meaningPt: "abrir caminho à frente", role: "semântico" }
    ],
    commonExamples: [
      { word: "前面", pinyin: "qiánmiàn", meaningPt: "na frente / adiante" },
      { word: "以前", pinyin: "yǐqián", meaningPt: "antes / antigamente" }
    ]
  },
  "动": {
    char: "动",
    pinyin: "dòng",
    hskLevel: 1,
    isolatedMeaningPt: "mover-se / agir / movimento",
    formationExplanationPt: "Combina 云 (nuvem em movimento) à esquerda + 力 (lì, 'força/músculo') à direita → aplicar força para gerar movimento.",
    components: [
      { symbol: "云", pinyin: "yún", meaningPt: "movimento contínuo", role: "semântico" },
      { symbol: "力", pinyin: "lì", meaningPt: "força / energia", role: "semântico" }
    ]
  },
  "剑": {
    char: "剑",
    pinyin: "jiàn",
    hskLevel: 3,
    isolatedMeaningPt: "espada de dois gumes",
    formationExplanationPt: "Composto fono-semântico: 佥 (qiān, fonético) à esquerda + radical de lâmina/faca vertical (刂) à direita → a espada tradicional do guerreiro e espadachim chinês.",
    components: [
      { symbol: "佥", pinyin: "qiān", meaningPt: "unir / componente fonético", role: "fonético" },
      { symbol: "刂 (刀)", pinyin: "dāo", meaningPt: "lâmina / espada afiada", role: "semântico" }
    ]
  },
  "救": {
    char: "救",
    pinyin: "jiù",
    hskLevel: 3,
    isolatedMeaningPt: "salvar / socorrer / resgatar",
    formationExplanationPt: "Composto fono-semântico: 求 (qiú, 'pedir ajuda', dando o som jiù) à esquerda + 攵 (mão que age prontamente) à direita → agir para socorrer quem precisa.",
    components: [
      { symbol: "求", pinyin: "qiú", meaningPt: "pedido de socorro (fonético jiù)", role: "fonético" },
      { symbol: "攵", pinyin: "pū", meaningPt: "mão que intervém e salva", role: "semântico" }
    ]
  },
  "直": {
    char: "直",
    pinyin: "zhí",
    hskLevel: 2,
    isolatedMeaningPt: "reto / direto / sempre (em 一直: o tempo todo / sempre)",
    formationExplanationPt: "Um olho (目) olhando ao longo de uma linha perfeitamente vertical (十) e uma base reta (L) → sem desvio, reto, continuamente (一直).",
    components: [
      { symbol: "十", pinyin: "shí", meaningPt: "linha de prumo reta", role: "semântico" },
      { symbol: "目", pinyin: "mù", meaningPt: "olho que mira em linha reta", role: "semântico" }
    ],
    commonExamples: [
      { word: "一直", pinyin: "yìzhí", meaningPt: "sempre / o tempo todo / reto" }
    ]
  },
  "城": {
    char: "城",
    pinyin: "chéng",
    hskLevel: 2,
    isolatedMeaningPt: "muralha / cidade",
    formationExplanationPt: "Composto fono-semântico: radical de terra batida (土) à esquerda indicando as grandes muralhas + 成 (chéng, 'completar/erguer', dando o som chéng) à direita → cidade murada.",
    components: [
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra batida da muralha", role: "semântico" },
      { symbol: "成", pinyin: "chéng", meaningPt: "erguer / fonético chéng", role: "fonético" }
    ],
    commonExamples: [
      { word: "城门", pinyin: "chéngmén", meaningPt: "portão da cidade" }
    ]
  },
  "河": {
    char: "河",
    pinyin: "hé",
    hskLevel: 2,
    isolatedMeaningPt: "rio",
    formationExplanationPt: "Radical de água de três gotas (氵) à esquerda + 可 (kě, fonético antigo que evoca o som da correnteza) à direita → curso de água natural, rio.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água corrente", role: "semântico" },
      { symbol: "可", pinyin: "kě", meaningPt: "componente fonético", role: "fonético" }
    ],
    commonExamples: [
      { word: "大河", pinyin: "dàhé", meaningPt: "grande rio" }
    ]
  },
  "桥": {
    char: "桥",
    pinyin: "qiáo",
    hskLevel: 3,
    isolatedMeaningPt: "ponte",
    formationExplanationPt: "Composto fono-semântico: radical de árvore/madeira (木) à esquerda indicando as vigas das pontes antigas + 乔 (qiáo, 'alto/arqueado', dando o som qiáo) à direita → estrutura de madeira elevada sobre a água.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / estrutura", role: "semântico" },
      { symbol: "乔", pinyin: "qiáo", meaningPt: "alto / arqueado (fonético qiáo)", role: "fonético" }
    ],
    commonExamples: [
      { word: "木桥", pinyin: "mùqiáo", meaningPt: "ponte de madeira" }
    ]
  },
  "木": {
    char: "木",
    pinyin: "mù",
    hskLevel: 1,
    isolatedMeaningPt: "árvore / madeira",
    formationExplanationPt: "Pictograma direto de uma árvore: o traço vertical é o tronco, os traços superiores/laterais são a copa e os inferiores são as raízes sob a terra.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "tronco, galhos e raízes da árvore", role: "pictográfico" }
    ],
    commonExamples: [
      { word: "木桥", pinyin: "mùqiáo", meaningPt: "ponte de madeira" }
    ]
  },
  "风": {
    char: "风",
    pinyin: "fēng",
    hskLevel: 1,
    isolatedMeaningPt: "vento",
    formationExplanationPt: "Mostra o contorno de uma vela ou corrente de ar que se espalha (几) com movimento interno (乂) → o sopro do vento.",
    components: [
      { symbol: "几", pinyin: "jī", meaningPt: "envelope de corrente de ar", role: "pictográfico" },
      { symbol: "乂", pinyin: "yì", meaningPt: "turbilhão / movimento do ar", role: "semântico" }
    ],
    commonExamples: [
      { word: "大风", pinyin: "dàfēng", meaningPt: "vento forte / ventania" }
    ]
  },
  "黑": {
    char: "黑",
    pinyin: "hēi",
    hskLevel: 2,
    isolatedMeaningPt: "preto / escuro",
    formationExplanationPt: "Pictograma antigo de uma chaminé ou janela por onde sai fumaça escurecida pelo fogo (灬, quatro brasas na base) → cor preta da fuligem ou escuridão da noite.",
    components: [
      { symbol: "里", pinyin: "lǐ", meaningPt: "chaminé / janela coberta de fuligem", role: "pictográfico" },
      { symbol: "灬 (火)", pinyin: "huǒ", meaningPt: "chamas de fogo na base", role: "semântico" }
    ],
    commonExamples: [
      { word: "天黑", pinyin: "tiānhēi", meaningPt: "escurecer / anoitecer" }
    ]
  },
  "慢": {
    char: "慢",
    pinyin: "màn",
    hskLevel: 2,
    isolatedMeaningPt: "devagar / lento",
    formationExplanationPt: "Radical de coração/mente (忄) à esquerda + 曼 (màn, 'estender-se longamente', dando o som màn) à direita → ritmo calmo e pausado.",
    components: [
      { symbol: "忄 (心)", pinyin: "xīn", meaningPt: "coração / ritmo mental", role: "semântico" },
      { symbol: "曼", pinyin: "màn", meaningPt: "prolongado (fonético màn)", role: "fonético" }
    ],
    commonExamples: [
      { word: "慢慢", pinyin: "mànmàn", meaningPt: "bem devagar / passo a passo" }
    ]
  },
  "快": {
    char: "快",
    pinyin: "kuài",
    hskLevel: 1,
    isolatedMeaningPt: "rápido / depressa / feliz",
    formationExplanationPt: "Radical de coração (忄) à esquerda + 夬 (guài, 'decisão rápida/fluir') à direita → agilidade ou coração leve.",
    components: [
      { symbol: "忄 (心)", pinyin: "xīn", meaningPt: "coração / impulso", role: "semântico" },
      { symbol: "夬", pinyin: "guài", meaningPt: "decisão ágil", role: "fonético" }
    ]
  },
  "远": {
    char: "远",
    pinyin: "yuǎn",
    hskLevel: 2,
    isolatedMeaningPt: "longe / distante",
    formationExplanationPt: "Radical de caminhar na estrada (辶) envolvendo 元 (yuán, dando o som yuǎn) → um caminho longo a percorrer.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / estrada", role: "semântico" },
      { symbol: "元", pinyin: "yuán", meaningPt: "componente fonético (yuǎn)", role: "fonético" }
    ]
  },
  "脚": {
    char: "脚",
    pinyin: "jiǎo",
    hskLevel: 3,
    isolatedMeaningPt: "pé / perna / base (山脚 = pé da montanha)",
    formationExplanationPt: "Radical de carne/corpo (月/肉) à esquerda + 却 (què, 'recuar/passo') à direita → parte do corpo que dá os passos.",
    components: [
      { symbol: "月 (肉)", pinyin: "ròu", meaningPt: "parte do corpo", role: "semântico" },
      { symbol: "却", pinyin: "què", meaningPt: "passo / movimento", role: "fonético" }
    ]
  },
  "空": {
    char: "空",
    pinyin: "kōng",
    hskLevel: 2,
    isolatedMeaningPt: "vazio / céu / espaço aberto",
    formationExplanationPt: "Radical de caverna/abóbada (穴) no topo + 工 (gōng, dando o som kōng e a ideia de espaço escavado) na base → espaço aberto, vazio silencioso.",
    components: [
      { symbol: "穴", pinyin: "xué", meaningPt: "caverna / espaço abobadado", role: "semântico" },
      { symbol: "工", pinyin: "gōng", meaningPt: "componente fonético (kōng)", role: "fonético" }
    ]
  },
  "床": {
    char: "床", pinyin: "chuáng", hskLevel: 1,
    isolatedMeaningPt: "cama / leito",
    formationExplanationPt: "Ideograma composto: abrigo/teto (广) protegendo uma estrutura de madeira (木) → cama.",
    components: [
      { symbol: "广", pinyin: "guǎng", meaningPt: "abrigo / teto", role: "semântico" },
      { symbol: "木", pinyin: "mù", meaningPt: "madeira", role: "semântico" }
    ]
  },
  "昨": {
    char: "昨", pinyin: "zuó", hskLevel: 1,
    isolatedMeaningPt: "ontem / passado",
    formationExplanationPt: "Fono-semântico: radical 日 (sol/dia) à esquerda + fonético 乍 à direita → o dia anterior.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol / dia", role: "semântico" },
      { symbol: "乍", pinyin: "zhà", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "工": {
    char: "工", pinyin: "gōng", hskLevel: 1,
    isolatedMeaningPt: "trabalho / ofício / ferramenta",
    formationExplanationPt: "Pictograma de um esquadro ou ferramenta de carpinteiro → símbolo do trabalho manual e profissional.",
    components: [
      { symbol: "工", pinyin: "gōng", meaningPt: "esquadro / ferramenta", role: "pictográfico" }
    ]
  },
  "作": {
    char: "作", pinyin: "zuò", hskLevel: 1,
    isolatedMeaningPt: "fazer / produzir / obra",
    formationExplanationPt: "Fono-semântico: radical de pessoa (亻) + fonético 乍 → pessoa executando uma tarefa.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "乍", pinyin: "zhà", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "到": {
    char: "到", pinyin: "dào", hskLevel: 1,
    isolatedMeaningPt: "chegar / alcançar / até",
    formationExplanationPt: "Fono-semântico: 至 (chegar ao solo) à esquerda + 刂 (faca, fonético dāo) à direita.",
    components: [
      { symbol: "至", pinyin: "zhì", meaningPt: "chegar / atingir", role: "semântico" },
      { symbol: "刂", pinyin: "dāo", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "现": {
    char: "现", pinyin: "xiàn", hskLevel: 1,
    isolatedMeaningPt: "agora / presente / aparecer",
    formationExplanationPt: "Radical de jade (王/玉) + 见 (ver) → o brilho do jade visível agora, o momento presente.",
    components: [
      { symbol: "王", pinyin: "yù", meaningPt: "jade / brilho", role: "semântico" },
      { symbol: "见", pinyin: "jiàn", meaningPt: "ver / aparecer", role: "semântico" }
    ]
  },
  "累": {
    char: "累", pinyin: "lèi", hskLevel: 2,
    isolatedMeaningPt: "cansado / exausto / acumular",
    formationExplanationPt: "Campo agrícola (田) sobre fios/cordas (系) → trabalho pesado e acumulado que gera cansaço.",
    components: [
      { symbol: "田", pinyin: "tián", meaningPt: "campo de trabalho", role: "semântico" },
      { symbol: "系", pinyin: "xì", meaningPt: "amarrar / acumular", role: "semântico" }
    ]
  },
  "想": {
    char: "想", pinyin: "xiǎng", hskLevel: 1,
    isolatedMeaningPt: "pensar / querer / sentir saudade",
    formationExplanationPt: "Fono-semântico: 相 (xiāng, imagem/aparência) sobre 心 (coração/mente) → formar imagens na mente.",
    components: [
      { symbol: "相", pinyin: "xiāng", meaningPt: "imagem / fonético", role: "fonético" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / mente", role: "semântico" }
    ]
  },
  "也": {
    char: "也", pinyin: "yě", hskLevel: 1,
    isolatedMeaningPt: "também",
    formationExplanationPt: "Partícula/advérbio gramatical de adição muito antigo, usado antes de verbos e adjetivos.",
    components: [
      { symbol: "也", pinyin: "yě", meaningPt: "advérbio de adição", role: "estrutural" }
    ]
  },
  "喜": {
    char: "喜", pinyin: "xǐ", hskLevel: 1,
    isolatedMeaningPt: "alegria / gostar / felicidade",
    formationExplanationPt: "Originalmente um tambor festivo (壴) sobre uma boca sorridente (口) → celebração e alegria.",
    components: [
      { symbol: "壴", pinyin: "zhù", meaningPt: "tambor de festa", role: "semântico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca rindo/cantando", role: "semântico" }
    ]
  },
  "欢": {
    char: "欢", pinyin: "huān", hskLevel: 1,
    isolatedMeaningPt: "contente / alegre / bem-vindo",
    formationExplanationPt: "Mão (又) + pessoa bocejando/exclamando (欠) → entusiasmo e contentamento.",
    components: [
      { symbol: "又", pinyin: "yòu", meaningPt: "mão / gesto", role: "estrutural" },
      { symbol: "欠", pinyin: "qiàn", meaningPt: "abrir a boca em exclamação", role: "semântico" }
    ]
  },
  "地": {
    char: "地", pinyin: "dì / de", hskLevel: 1,
    isolatedMeaningPt: "terra / chão (dì); partícula adverbial (de)",
    formationExplanationPt: "Radical de terra (土) + 也 → solo/lugar; como partícula gramatical (de) liga advérbios a verbos.",
    components: [
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / solo", role: "semântico" },
      { symbol: "也", pinyin: "yě", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "方": {
    char: "方", pinyin: "fāng", hskLevel: 1,
    isolatedMeaningPt: "direção / região / quadrado / método",
    formationExplanationPt: "Pictograma antigo de duas embarcações lado a lado ou de um arado indicando direção e área.",
    components: [
      { symbol: "方", pinyin: "fāng", meaningPt: "direção / área", role: "pictográfico" }
    ]
  },
  "张": {
    char: "张", pinyin: "zhāng", hskLevel: 1,
    isolatedMeaningPt: "estender / abrir; classificador de mesas e papéis",
    formationExplanationPt: "Arco (弓) + longo (长) → estender a corda do arco; por extensão, classificador de superfícies planas.",
    components: [
      { symbol: "弓", pinyin: "gōng", meaningPt: "arco", role: "semântico" },
      { symbol: "长", pinyin: "cháng", meaningPt: "longo / estendido", role: "fonético" }
    ]
  },
  "问": {
    char: "问", pinyin: "wèn", hskLevel: 1,
    isolatedMeaningPt: "perguntar / indagar",
    formationExplanationPt: "Uma boca (口) dentro de uma porta (门) → bater à porta e fazer uma pergunta.",
    components: [
      { symbol: "门", pinyin: "mén", meaningPt: "porta (e pista fonética)", role: "fonético" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / fala", role: "semântico" }
    ]
  },
  "什": {
    char: "什", pinyin: "shén", hskLevel: 1,
    isolatedMeaningPt: "elemento de 什么 (o quê)",
    formationExplanationPt: "Radical de pessoa (亻) + dez (十) → originalmente 'grupo de dez', hoje usado no pronome 什么.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "estrutural" },
      { symbol: "十", pinyin: "shí", meaningPt: "dez / fonético", role: "fonético" }
    ]
  },
  "么": {
    char: "么", pinyin: "me", hskLevel: 1,
    isolatedMeaningPt: "sufixo interrogativo e demonstrativo",
    formationExplanationPt: "Forma simplificada usada como sufixo átono em palavras como 什么 (o quê) e 这么 (tão).",
    components: [
      { symbol: "么", pinyin: "me", meaningPt: "sufixo gramatical", role: "estrutural" }
    ]
  },
  "谢": {
    char: "谢", pinyin: "xiè", hskLevel: 1,
    isolatedMeaningPt: "agradecer",
    formationExplanationPt: "Fono-semântico: radical de fala (讠) + fonético 射 (shè) → expressar gratidão em palavras.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavras", role: "semântico" },
      { symbol: "射", pinyin: "shè", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "等": {
    char: "等", pinyin: "děng", hskLevel: 1,
    isolatedMeaningPt: "esperar / aguardar / classe",
    formationExplanationPt: "Bambu (竹) sobre templo/repartição (寺) → originalmente organizar tábuas de bambu em fila, daí esperar.",
    components: [
      { symbol: "竹", pinyin: "zhú", meaningPt: "bambu", role: "semântico" },
      { symbol: "寺", pinyin: "sì", meaningPt: "templo / ordem", role: "fonético" }
    ]
  },
  "打": {
    char: "打", pinyin: "dǎ", hskLevel: 1,
    isolatedMeaningPt: "bater / acionar / fazer (com as mãos)",
    formationExplanationPt: "Radical de mão (扌) + fonético 丁 (dīng) → verbo genérico de ação manual (打开, 打电话).",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "丁", pinyin: "dīng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "开": {
    char: "开", pinyin: "kāi", hskLevel: 1,
    isolatedMeaningPt: "abrir / ligar / iniciar",
    formationExplanationPt: "Derivado de duas mãos removendo a tranca de uma porta → abrir ou ligar.",
    components: [
      { symbol: "开", pinyin: "kāi", meaningPt: "abrir a tranca", role: "pictográfico" }
    ]
  },
  "始": {
    char: "始", pinyin: "shǐ", hskLevel: 2,
    isolatedMeaningPt: "início / começar",
    formationExplanationPt: "Radical 女 (mulher/origem da vida) + fonético 台 → ponto de partida, começo.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher / origem", role: "semântico" },
      { symbol: "台", pinyin: "tái", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "没": {
    char: "没", pinyin: "méi", hskLevel: 1,
    isolatedMeaningPt: "não (ter / ter feito)",
    formationExplanationPt: "Radical de água (氵) + 殳 → originalmente 'afundar/desaparecer na água', daí 'não existir / não ter'.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água", role: "semântico" },
      { symbol: "殳", pinyin: "shū", meaningPt: "ação / movimento", role: "estrutural" }
    ]
  },
  "太": {
    char: "太", pinyin: "tài", hskLevel: 1,
    isolatedMeaningPt: "demais / excessivamente / supremo",
    formationExplanationPt: "大 (grande) com um ponto extra embaixo (丶) → além do grande, 'demais'.",
    components: [
      { symbol: "大", pinyin: "dà", meaningPt: "grande", role: "semântico" },
      { symbol: "丶", pinyin: "diǎn", meaningPt: "marca de excesso", role: "estrutural" }
    ]
  },
  "是": {
    char: "是", pinyin: "shì", hskLevel: 1,
    isolatedMeaningPt: "ser / sim / correto",
    formationExplanationPt: "Sol (日) sobre reto/correto (正) → aquilo que é claro e verdadeiro, verbo 'ser'.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol / clareza", role: "semântico" },
      { symbol: "疋", pinyin: "shū", meaningPt: "reto / correto", role: "semântico" }
    ]
  },
  "面": {
    char: "面", pinyin: "miàn", hskLevel: 1,
    isolatedMeaningPt: "face / lado / superfície / macarrão",
    formationExplanationPt: "Pictograma de um rosto contornado com os olhos no centro → face ou lado (里面, 外面).",
    components: [
      { symbol: "面", pinyin: "miàn", meaningPt: "rosto / superfície", role: "pictográfico" }
    ]
  },
  "还": {
    char: "还", pinyin: "hái / huán", hskLevel: 1,
    isolatedMeaningPt: "ainda (hái) / devolver (huán)",
    formationExplanationPt: "Radical de caminho (辶) + 不 → originalmente retornar pelo caminho (devolver), hoje muito usado como 'ainda'.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / movimento", role: "semântico" },
      { symbol: "不", pinyin: "bù", meaningPt: "componente estrutural", role: "estrutural" }
    ]
  },
  "会": {
    char: "会", pinyin: "huì", hskLevel: 1,
    isolatedMeaningPt: "saber (habilidade) / momento / reunir",
    formationExplanationPt: "Cobertura (人) reunindo nuvens/pessoas (云) → encontro, breve momento (一会儿) ou habilidade.",
    components: [
      { symbol: "人", pinyin: "rén", meaningPt: "reunir / cobertura", role: "semântico" },
      { symbol: "云", pinyin: "yún", meaningPt: "nuvem / fala", role: "estrutural" }
    ]
  },
  "儿": {
    char: "儿", pinyin: "ér / r", hskLevel: 1,
    isolatedMeaningPt: "criança / sufixo diminutivo ou de lugar (-r)",
    formationExplanationPt: "Pictograma das pernas de uma criança; no falar de Pequim atua como sufixo 'r' (哪儿, 一会儿).",
    components: [
      { symbol: "儿", pinyin: "ér", meaningPt: "criança / sufixo", role: "pictográfico" }
    ]
  },
  "眼": {
    char: "眼", pinyin: "yǎn", hskLevel: 2,
    isolatedMeaningPt: "olho",
    formationExplanationPt: "Fono-semântico: radical 目 (olho) à esquerda + fonético 艮 (gèn) à direita.",
    components: [
      { symbol: "目", pinyin: "mù", meaningPt: "olho", role: "semântico" },
      { symbol: "艮", pinyin: "gèn", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "睛": {
    char: "睛", pinyin: "jīng", hskLevel: 2,
    isolatedMeaningPt: "pupila / globo ocular",
    formationExplanationPt: "Fono-semântico: radical 目 (olho) à esquerda + fonético 青 (qīng) à direita → pupila do olho.",
    components: [
      { symbol: "目", pinyin: "mù", meaningPt: "olho", role: "semântico" },
      { symbol: "青", pinyin: "qīng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "关": {
    char: "关", pinyin: "guān", hskLevel: 1,
    isolatedMeaningPt: "fechar / desligar / relação",
    formationExplanationPt: "Forma simplificada de 關 (passar a tranca na porta) → fechar uma porta ou desligar o computador.",
    components: [
      { symbol: "丷", pinyin: "bā", meaningPt: "topo / tranca", role: "estrutural" },
      { symbol: "天", pinyin: "tiān", meaningPt: "estrutura central", role: "estrutural" }
    ]
  },
  "进": {
    char: "进", pinyin: "jìn", hskLevel: 1,
    isolatedMeaningPt: "entrar / avançar",
    formationExplanationPt: "Radical de caminhar (辶) + 井 (poço/pátio) → dar passos para dentro de um lugar.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar", role: "semântico" },
      { symbol: "井", pinyin: "jǐng", meaningPt: "recinto / fonético", role: "fonético" }
    ]
  },
  "朋": {
    char: "朋", pinyin: "péng", hskLevel: 1,
    isolatedMeaningPt: "companheiro / amigo",
    formationExplanationPt: "Dois elementos idênticos lado a lado (月 + 月, originalmente dois cordões de conchas) → pessoas que caminham juntas.",
    components: [
      { symbol: "月", pinyin: "yuè", meaningPt: "par unido (duplicado)", role: "pictográfico" }
    ]
  },
  "友": {
    char: "友", pinyin: "yǒu", hskLevel: 1,
    isolatedMeaningPt: "amigo / amizade",
    formationExplanationPt: "Originalmente duas mãos direitas (又 + 又) unidas em apoio mútuo → amizade.",
    components: [
      { symbol: "又", pinyin: "yòu", meaningPt: "mão estendida", role: "semântico" }
    ]
  },
  "啊": {
    char: "啊", pinyin: "a", hskLevel: 1,
    isolatedMeaningPt: "partícula de exclamação / ênfase amigável",
    formationExplanationPt: "Radical de boca (口) + fonético 阿 (ā) → som vocal expressivo no final da frase.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / som", role: "semântico" },
      { symbol: "阿", pinyin: "ā", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "吗": {
    char: "吗", pinyin: "ma", hskLevel: 1,
    isolatedMeaningPt: "partícula interrogativa (sim/não)",
    formationExplanationPt: "Radical de boca (口) + fonético 马 (mǎ) → marca de pergunta no fim da frase.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / pergunta", role: "semântico" },
      { symbol: "马", pinyin: "mǎ", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "刚": {
    char: "刚", pinyin: "gāng", hskLevel: 2,
    isolatedMeaningPt: "recém / firme / exatamente agora",
    formationExplanationPt: "Fono-semântico: 冈 (gāng) + radical de faca (刂) → originalmente 'aço duro', usado também para 'agora há pouco'.",
    components: [
      { symbol: "冈", pinyin: "gāng", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "刂", pinyin: "dāo", meaningPt: "lâmina / firmeza", role: "semântico" }
    ]
  },
  "才": {
    char: "才", pinyin: "cái", hskLevel: 2,
    isolatedMeaningPt: "só agora / talento",
    formationExplanationPt: "Pictograma de um broto rompendo o solo → início, talento ou 'somente agora'.",
    components: [
      { symbol: "才", pinyin: "cái", meaningPt: "broto / início", role: "pictográfico" }
    ]
  },
  "点": {
    char: "点", pinyin: "diǎn", hskLevel: 1,
    isolatedMeaningPt: "ponto / hora / um pouco / pedir",
    formationExplanationPt: "占 + quatro pontos de fogo (灬) → pequena marca ou ponto (一点, 有点, 三点).",
    components: [
      { symbol: "占", pinyin: "zhān", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "灬", pinyin: "huǒ", meaningPt: "marcas / pontos", role: "semântico" }
    ]
  },
  "那": {
    char: "那", pinyin: "nà", hskLevel: 1,
    isolatedMeaningPt: "aquele / aquela / então",
    formationExplanationPt: "Demonstrativo de distância ('aquele') e conector conversacional ('então').",
    components: [
      { symbol: "阝", pinyin: "yì", meaningPt: "localidade / região", role: "semântico" }
    ]
  },
  "休": {
    char: "休", pinyin: "xiū", hskLevel: 1,
    isolatedMeaningPt: "repousar / descansar",
    formationExplanationPt: "Ideograma clássico: uma pessoa (亻) descansando encostada à sombra de uma árvore (木).",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "木", pinyin: "mù", meaningPt: "árvore", role: "semântico" }
    ]
  },
  "息": {
    char: "息", pinyin: "xī", hskLevel: 1,
    isolatedMeaningPt: "respirar / fôlego / cessar",
    formationExplanationPt: "Nariz (自) sobre coração (心) → o ritmo da respiração e do descanso (休息).",
    components: [
      { symbol: "自", pinyin: "zì", meaningPt: "nariz (respiração)", role: "semântico" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração", role: "semântico" }
    ]
  },
  "吧": {
    char: "吧", pinyin: "ba", hskLevel: 1,
    isolatedMeaningPt: "partícula de sugestão suave",
    formationExplanationPt: "Radical de boca (口) + fonético 巴 (bā) → suaviza convites e sugestões no final da frase.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / tom de voz", role: "semântico" },
      { symbol: "巴", pinyin: "bā", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "哪": {
    char: "哪", pinyin: "nǎ", hskLevel: 1,
    isolatedMeaningPt: "qual / onde (com 儿)",
    formationExplanationPt: "Radical de boca (口) + 那 → transforma 'aquele' em pergunta ('qual?').",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / pergunta", role: "semântico" },
      { symbol: "那", pinyin: "nà", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "写": {
    char: "写", pinyin: "xiě", hskLevel: 1,
    isolatedMeaningPt: "escrever / compor",
    formationExplanationPt: "Cobertura (冖) + 与 → forma simplificada de 寫, ato de registrar palavras por escrito.",
    components: [
      { symbol: "冖", pinyin: "mì", meaningPt: "cobertura", role: "estrutural" },
      { symbol: "与", pinyin: "yǔ", meaningPt: "componente simplificado", role: "estrutural" }
    ]
  },
  "又": {
    char: "又", pinyin: "yòu", hskLevel: 1,
    isolatedMeaningPt: "novamente / de novo (passado)",
    formationExplanationPt: "Pictograma da mão direita; usado como advérbio para indicar repetição já ocorrida.",
    components: [
      { symbol: "又", pinyin: "yòu", meaningPt: "mão direita", role: "pictográfico" }
    ]
  },
  "呢": {
    char: "呢", pinyin: "ne", hskLevel: 1,
    isolatedMeaningPt: "e quanto a...? (partícula interrogativa)",
    formationExplanationPt: "Radical de boca (口) + fonético 尼 (ní) → devolve a pergunta de forma natural.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / fala", role: "semântico" },
      { symbol: "尼", pinyin: "ní", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "个": {
    char: "个", pinyin: "gè", hskLevel: 1,
    isolatedMeaningPt: "classificador geral (unidade)",
    formationExplanationPt: "Originalmente um talo de bambu individual → classificador genérico mais usado do Mandarim.",
    components: [
      { symbol: "人", pinyin: "rén", meaningPt: "topo em folha", role: "pictográfico" },
      { symbol: "丨", pinyin: "gǔn", meaningPt: "haste vertical", role: "pictográfico" }
    ]
  },
  "名": {
    char: "名", pinyin: "míng", hskLevel: 1,
    isolatedMeaningPt: "nome / fama",
    formationExplanationPt: "Crepúsculo/noite (夕) + boca (口) → no escuro, quando não se vê o rosto, usa-se a boca para dizer o nome.",
    components: [
      { symbol: "夕", pinyin: "xī", meaningPt: "noite / escuro", role: "semântico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / chamar", role: "semântico" }
    ]
  },
  "对": {
    char: "对", pinyin: "duì", hskLevel: 1,
    isolatedMeaningPt: "certo / correto / em relação a",
    formationExplanationPt: "Mão (又) + medida/polegada (寸) → alinhado com precisão, correto.",
    components: [
      { symbol: "又", pinyin: "yòu", meaningPt: "mão", role: "semântico" },
      { symbol: "寸", pinyin: "cùn", meaningPt: "medida / regra", role: "semântico" }
    ]
  },
  "日": {
    char: "日", pinyin: "rì", hskLevel: 1,
    isolatedMeaningPt: "sol / dia",
    formationExplanationPt: "Pictograma estilizado do disco solar com uma marca no centro.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol", role: "pictográfico" }
    ]
  },
  "加": {
    char: "加", pinyin: "jiā", hskLevel: 2,
    isolatedMeaningPt: "somar / acrescentar / mais",
    formationExplanationPt: "Força (力) + boca (口) → somar esforço e palavras para aumentar ou juntar.",
    components: [
      { symbol: "力", pinyin: "lì", meaningPt: "força", role: "semântico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" }
    ]
  },
  "月": {
    char: "月", pinyin: "yuè", hskLevel: 1,
    isolatedMeaningPt: "lua / mês",
    formationExplanationPt: "Pictograma da lua crescente no céu noturno.",
    components: [
      { symbol: "月", pinyin: "yuè", meaningPt: "lua crescente", role: "pictográfico" }
    ]
  },
  "就": {
    char: "就", pinyin: "jiù", hskLevel: 1,
    isolatedMeaningPt: "logo / exatamente / então",
    formationExplanationPt: "京 (torre/capital) + 尤 → originalmente 'ir em direção a', hoje advérbio essencial de ênfase e rapidez.",
    components: [
      { symbol: "京", pinyin: "jīng", meaningPt: "torre / capital", role: "semântico" },
      { symbol: "尤", pinyin: "yóu", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "原": {
    char: "原", pinyin: "yuán", hskLevel: 2,
    isolatedMeaningPt: "origem / fonte / planície",
    formationExplanationPt: "Penhasco (厂) com água/nascente brotando (白+小) → nascente, origem de algo.",
    components: [
      { symbol: "厂", pinyin: "hǎn", meaningPt: "penhasco / rocha", role: "semântico" },
      { symbol: "白", pinyin: "bái", meaningPt: "nascente clara", role: "semântico" }
    ]
  },
  "忘": {
    char: "忘", pinyin: "wàng", hskLevel: 2,
    isolatedMeaningPt: "esquecer",
    formationExplanationPt: "亡 (desaparecer/perder, também fonético wáng) sobre 心 (coração/mente) → apagar-se da mente.",
    components: [
      { symbol: "亡", pinyin: "wáng", meaningPt: "desaparecer / fonético", role: "fonético" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / mente", role: "semântico" }
    ]
  },
  "聊": {
    char: "聊", pinyin: "liáo", hskLevel: 2,
    isolatedMeaningPt: "conversar / bater papo",
    formationExplanationPt: "Radical de orelha (耳) à esquerda + fonético 卯 → ouvir e conversar à vontade.",
    components: [
      { symbol: "耳", pinyin: "ěr", meaningPt: "orelha / escutar", role: "semântico" },
      { symbol: "卯", pinyin: "mǎo", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "间": {
    char: "间", pinyin: "jiān", hskLevel: 1,
    isolatedMeaningPt: "espaço / intervalo / entre",
    formationExplanationPt: "O sol (日) visto pela fresta de uma porta (门) → o espaço ou intervalo entre dois pontos (时间).",
    components: [
      { symbol: "门", pinyin: "mén", meaningPt: "porta", role: "semântico" },
      { symbol: "日", pinyin: "rì", meaningPt: "sol / luz pela fresta", role: "semântico" }
    ]
  },
  "再": {
    char: "再", pinyin: "zài", hskLevel: 1,
    isolatedMeaningPt: "de novo / novamente (futuro)",
    formationExplanationPt: "Indica repetir uma ação no futuro (再见 = até breve, 再来 = vir novamente).",
    components: [
      { symbol: "再", pinyin: "zài", meaningPt: "repetição futura", role: "estrutural" }
    ]
  },
  "岚": {
    char: "岚", pinyin: "lán", hskLevel: 1,
    isolatedMeaningPt: "névoa da montanha / bruma",
    formationExplanationPt: "Ideograma composto: montanha (山) no topo + vento (风) embaixo → a névoa que sopra entre os picos das montanhas.",
    components: [
      { symbol: "山", pinyin: "shān", meaningPt: "montanha", role: "semântico" },
      { symbol: "风", pinyin: "fēng", meaningPt: "vento", role: "semântico" }
    ]
  },
  "陈": {
    char: "陈", pinyin: "chén", hskLevel: 1,
    isolatedMeaningPt: "sobrenome Chen / antigo / expor",
    formationExplanationPt: "Radical de colina/muro (阝) à esquerda + leste (东) à direita → sobrenome tradicional chinês.",
    components: [
      { symbol: "阝", pinyin: "fù", meaningPt: "colina / muralha", role: "semântico" },
      { symbol: "东", pinyin: "dōng", meaningPt: "leste (fonético)", role: "fonético" }
    ]
  },
  "飞": {
    char: "飞", pinyin: "fēi", hskLevel: 2,
    isolatedMeaningPt: "voar",
    formationExplanationPt: "Pictograma estilizado de um pássaro abrindo as asas e subindo aos céus em pleno voo.",
    components: [
      { symbol: "飞", pinyin: "fēi", meaningPt: "asas em voo", role: "pictográfico" }
    ]
  },
  "苏": {
    char: "苏", pinyin: "sū", hskLevel: 1,
    isolatedMeaningPt: "sobrenome Su / reviver / despertar",
    formationExplanationPt: "Radical de planta/erva (艹) no topo + 办 → originalmente uma planta aromática; hoje sobrenome comum.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta / erva", role: "semântico" },
      { symbol: "办", pinyin: "bàn", meaningPt: "componente estrutural", role: "estrutural" }
    ]
  },
  "周": {
    char: "周", pinyin: "zhōu", hskLevel: 1,
    isolatedMeaningPt: "sobrenome Zhou / ao redor / semana",
    formationExplanationPt: "Pictograma de um campo cercado e bem cultivado em toda a sua volta.",
    components: [
      { symbol: "周", pinyin: "zhōu", meaningPt: "contorno completo", role: "pictográfico" }
    ]
  },
  "哥": {
    char: "哥", pinyin: "gē", hskLevel: 1,
    isolatedMeaningPt: "irmão mais velho / rapaz mais velho",
    formationExplanationPt: "Dois caracteres 可 (poder/cantar) empilhados → originalmente 'cantar em coro', depois passou a designar o irmão mais velho.",
    components: [
      { symbol: "可", pinyin: "kě", meaningPt: "voz / poder (duplicado)", role: "fonético" }
    ]
  },
  "墙": {
    char: "墙", pinyin: "qiáng", hskLevel: 2,
    isolatedMeaningPt: "muralha / parede / muro",
    formationExplanationPt: "Radical de terra/barro (土) à esquerda indicando construção sólida + fonético 啬 à direita.",
    components: [
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / alvenaria", role: "semântico" },
      { symbol: "啬", pinyin: "sè", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "巨": {
    char: "巨", pinyin: "jù", hskLevel: 3,
    isolatedMeaningPt: "gigantesco / enorme / colossal",
    formationExplanationPt: "Pictograma antigo de um grande esquadro de carpinteiro usado para medir obras enormes → 'imenso, colossal'.",
    components: [
      { symbol: "巨", pinyin: "jù", meaningPt: "esquadro gigante", role: "pictográfico" }
    ]
  },
  "鸟": {
    char: "鸟", pinyin: "niǎo", hskLevel: 2,
    isolatedMeaningPt: "pássaro / ave",
    formationExplanationPt: "Pictograma de um pássaro de perfil, com cabeça, olho (ponto interno), asa e cauda.",
    components: [
      { symbol: "鸟", pinyin: "niǎo", meaningPt: "ave de perfil", role: "pictográfico" }
    ]
  },
  "南": {
    char: "南", pinyin: "nán", hskLevel: 1,
    isolatedMeaningPt: "sul",
    formationExplanationPt: "Representava originalmente um instrumento musical de bronze usado nos ritos do sul.",
    components: [
      { symbol: "南", pinyin: "nán", meaningPt: "direção sul", role: "pictográfico" }
    ]
  },
  "跑": {
    char: "跑", pinyin: "pǎo", hskLevel: 2,
    isolatedMeaningPt: "correr / fugir",
    formationExplanationPt: "Radical de pé (⻊, 足) à esquerda indicando movimento das pernas + fonético 包 (bāo).",
    components: [
      { symbol: "⻊", pinyin: "zú", meaningPt: "pé / perna", role: "semântico" },
      { symbol: "包", pinyin: "bāo", meaningPt: "embrulhar (fonético)", role: "fonético" }
    ]
  },
  "倒": {
    char: "倒", pinyin: "dǎo", hskLevel: 2,
    isolatedMeaningPt: "cair / desabar / tombar",
    formationExplanationPt: "Radical de pessoa (亻) à esquerda + 到 (chegar ao chão) à direita → cair ao chão, desmoronar.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "到", pinyin: "dào", meaningPt: "chegar (fonético)", role: "fonético" }
    ]
  },
  "拉": {
    char: "拉", pinyin: "lā", hskLevel: 2,
    isolatedMeaningPt: "puxar / segurar pela mão",
    formationExplanationPt: "Radical de mão (扌) à esquerda + 立 (ficar de pé) à direita → puxar alguém com a mão para levantá-lo ou levá-lo.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "立", pinyin: "lì", meaningPt: "ficar de pé (fonético)", role: "fonético" }
    ]
  },
  "活": {
    char: "活", pinyin: "huó", hskLevel: 2,
    isolatedMeaningPt: "viver / vivo / sobreviver",
    formationExplanationPt: "Radical de água (氵) à esquerda + 舌 (língua/fala) à direita → água corrente simbolizando a vida que flui.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água corrente", role: "semântico" },
      { symbol: "舌", pinyin: "shé", meaningPt: "língua (fonético)", role: "fonético" }
    ]
  },
  "刀": {
    char: "刀", pinyin: "dāo", hskLevel: 2,
    isolatedMeaningPt: "lâmina / faca / espada de um fio",
    formationExplanationPt: "Pictograma direto da lâmina curva com cabo usada em combate ou trabalho.",
    components: [
      { symbol: "刀", pinyin: "dāo", meaningPt: "lâmina", role: "pictográfico" }
    ]
  },
  "双": {
    char: "双", pinyin: "shuāng", hskLevel: 2,
    isolatedMeaningPt: "par / duplo / dois",
    formationExplanationPt: "Duas mãos direitas (又 + 又) lado a lado → um par de coisas juntas.",
    components: [
      { symbol: "又", pinyin: "yòu", meaningPt: "mão direita (duplicada)", role: "semântico" }
    ]
  },
  "练": {
    char: "练", pinyin: "liàn", hskLevel: 2,
    isolatedMeaningPt: "praticar / treinar",
    formationExplanationPt: "Radical de seda/fio (纟) + 东 → originalmente ferver e amaciar a seda repetidas vezes; hoje 'treinar/praticar'.",
    components: [
      { symbol: "纟", pinyin: "sī", meaningPt: "fio de seda", role: "semântico" },
      { symbol: "东", pinyin: "dōng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "习": {
    char: "习", pinyin: "xí", hskLevel: 1,
    isolatedMeaningPt: "praticar / estudar / hábito",
    formationExplanationPt: "Representa a asa de um pássaro jovem batendo repetidas vezes para aprender a voar.",
    components: [
      { symbol: "习", pinyin: "xí", meaningPt: "bater de asas", role: "pictográfico" }
    ]
  },
  "草": {
    char: "草", pinyin: "cǎo", hskLevel: 2,
    isolatedMeaningPt: "grama / capim / erva",
    formationExplanationPt: "Radical de planta (艹) no topo + 早 (cedo/manhã) → a vegetação verde que brota cedo na terra.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta", role: "semântico" },
      { symbol: "早", pinyin: "zǎo", meaningPt: "cedo (fonético)", role: "fonético" }
    ]
  },
  "树": {
    char: "树", pinyin: "shù", hskLevel: 2,
    isolatedMeaningPt: "árvore",
    formationExplanationPt: "Radical de madeira/árvore (木) à esquerda + 对 (duì) à direita → árvore plantada firme no solo.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / árvore", role: "semântico" },
      { symbol: "对", pinyin: "duì", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "秘": {
    char: "秘", pinyin: "mì", hskLevel: 3,
    isolatedMeaningPt: "secreto / mistério",
    formationExplanationPt: "Radical de grão/colheita (禾) + 必 (bì) → algo guardado em segredo, oculto aos olhos.",
    components: [
      { symbol: "禾", pinyin: "hé", meaningPt: "grão", role: "semântico" },
      { symbol: "必", pinyin: "bì", meaningPt: "certo (fonético)", role: "fonético" }
    ]
  },
  "密": {
    char: "密", pinyin: "mì", hskLevel: 3,
    isolatedMeaningPt: "denso / íntimo / secreto",
    formationExplanationPt: "Teto (宀) + 必 + montanha (山) → algo escondido bem fundo nas montanhas.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / abrigo", role: "semântico" },
      { symbol: "山", pinyin: "shān", meaningPt: "montanha", role: "semântico" }
    ]
  },
  "屋": {
    char: "屋", pinyin: "wū", hskLevel: 2,
    isolatedMeaningPt: "casa / cômodo / telhado",
    formationExplanationPt: "Radical de abrigo/corpo (尸) + 至 (chegar) → o lugar onde se chega para abrigar-se.",
    components: [
      { symbol: "尸", pinyin: "shī", meaningPt: "abrigo / teto", role: "semântico" },
      { symbol: "至", pinyin: "zhì", meaningPt: "chegar", role: "semântico" }
    ]
  },
  "顶": {
    char: "顶", pinyin: "dǐng", hskLevel: 2,
    isolatedMeaningPt: "topo / cume / telhado",
    formationExplanationPt: "丁 (prego/topo) à esquerda + 页 (cabeça) à direita → o ponto mais alto acima da cabeça.",
    components: [
      { symbol: "丁", pinyin: "dīng", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "页", pinyin: "yè", meaningPt: "cabeça", role: "semântico" }
    ]
  },
  "追": {
    char: "追", pinyin: "zhuī", hskLevel: 2,
    isolatedMeaningPt: "perseguir / correr atrás",
    formationExplanationPt: "Radical de caminhar rápido (辶) envolvendo 𠂤 → correr atrás de alguém ou de um objetivo.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / movimento", role: "semântico" },
      { symbol: "𠂤", pinyin: "duī", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "保": {
    char: "保", pinyin: "bǎo", hskLevel: 3,
    isolatedMeaningPt: "proteger / guardar",
    formationExplanationPt: "Radical de pessoa (亻) à esquerda + 呆 (criança) à direita → um adulto segurando e protegendo uma criança.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "呆", pinyin: "dāi", meaningPt: "criança protegida", role: "semântico" }
    ]
  },
  "护": {
    char: "护", pinyin: "hù", hskLevel: 3,
    isolatedMeaningPt: "proteger / defender",
    formationExplanationPt: "Radical de mão (扌) à esquerda + 户 (porta/lar) à direita → usar as mãos para defender a porta de casa.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "户", pinyin: "hù", meaningPt: "porta / lar (fonético)", role: "fonético" }
    ]
  },
  "同": {
    char: "同", pinyin: "tóng", hskLevel: 1,
    isolatedMeaningPt: "mesmo / junto / igual",
    formationExplanationPt: "Cobertura comum (冂) + 一 + boca (口) → falar juntos sob o mesmo teto.",
    components: [
      { symbol: "冂", pinyin: "jiōng", meaningPt: "espaço comum", role: "estrutural" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" }
    ]
  },
  "伴": {
    char: "伴", pinyin: "bàn", hskLevel: 2,
    isolatedMeaningPt: "companheiro / acompanhar",
    formationExplanationPt: "Radical de pessoa (亻) à esquerda + 半 (metade) à direita → a pessoa que caminha ao seu lado.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "半", pinyin: "bàn", meaningPt: "metade (fonético)", role: "fonético" }
    ]
  },
  "受": {
    char: "受", pinyin: "shòu", hskLevel: 2,
    isolatedMeaningPt: "receber / sofrer",
    formationExplanationPt: "Duas mãos (爫 e 又) passando um objeto entre si → receber algo (bom ou ruim, como um ferimento).",
    components: [
      { symbol: "爫", pinyin: "zhǎo", meaningPt: "mão superior", role: "semântico" },
      { symbol: "又", pinyin: "yòu", meaningPt: "mão inferior", role: "semântico" }
    ]
  },
  "伤": {
    char: "伤", pinyin: "shāng", hskLevel: 2,
    isolatedMeaningPt: "ferir / ferimento / machucar",
    formationExplanationPt: "Radical de pessoa (亻) à esquerda + 𠂊+力 → pessoa atingida e ferida.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "力", pinyin: "lì", meaningPt: "força / golpe", role: "semântico" }
    ]
  },
  "希": {
    char: "希", pinyin: "xī", hskLevel: 2,
    isolatedMeaningPt: "esperança / desejar / raro",
    formationExplanationPt: "Fios cruzados (乂) sobre tecido (巾) → algo fino, precioso e desejado com esperança.",
    components: [
      { symbol: "乂", pinyin: "yì", meaningPt: "fios cruzados", role: "semântico" },
      { symbol: "巾", pinyin: "jīn", meaningPt: "tecido", role: "semântico" }
    ]
  },
  "望": {
    char: "望", pinyin: "wàng", hskLevel: 2,
    isolatedMeaningPt: "olhar ao longe / esperar",
    formationExplanationPt: "Pessoa olhando para a lua (月) cheia ao longe → fitar o horizonte com esperança.",
    components: [
      { symbol: "月", pinyin: "yuè", meaningPt: "lua", role: "semântico" },
      { symbol: "王", pinyin: "wáng", meaningPt: "pessoa em pé", role: "estrutural" }
    ]
  },
  "海": {
    char: "海", pinyin: "hǎi", hskLevel: 2,
    isolatedMeaningPt: "mar / oceano",
    formationExplanationPt: "Radical de água (氵) à esquerda + 每 (cada/todo) à direita → todas as águas do mundo reunidas no grande mar.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água", role: "semântico" },
      { symbol: "每", pinyin: "měi", meaningPt: "cada / imenso (fonético)", role: "fonético" }
    ]
  },
  "自": {
    char: "自", pinyin: "zì", hskLevel: 2,
    isolatedMeaningPt: "próprio / si mesmo / desde",
    formationExplanationPt: "Pictograma antigo de um nariz — na cultura chinesa, aponta-se para o próprio nariz ao dizer 'eu mesmo'.",
    components: [
      { symbol: "自", pinyin: "zì", meaningPt: "nariz / si mesmo", role: "pictográfico" }
    ]
  },
  "由": {
    char: "由", pinyin: "yóu", hskLevel: 3,
    isolatedMeaningPt: "origem / razão / por",
    formationExplanationPt: "Broto emergindo de um recipiente/semente → origem, causa; junto com 自 forma 自由 (liberdade).",
    components: [
      { symbol: "由", pinyin: "yóu", meaningPt: "broto surgindo", role: "pictográfico" }
    ]
  },
  "蓝": {
    char: "蓝", pinyin: "lán", hskLevel: 2,
    isolatedMeaningPt: "azul",
    formationExplanationPt: "Radical de planta (艹) no topo + 监 (jiān) → originalmente a planta índigo usada para tingir tecidos de azul.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta tintureira", role: "semântico" },
      { symbol: "监", pinyin: "jiān", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "世": {
    char: "世", pinyin: "shì", hskLevel: 2,
    isolatedMeaningPt: "geração / mundo / era",
    formationExplanationPt: "Três dezenas (三十) unidas → trinta anos, ou seja, uma geração humana e o mundo em que vive.",
    components: [
      { symbol: "世", pinyin: "shì", meaningPt: "geração / era", role: "semântico" }
    ]
  },
  "界": {
    char: "界", pinyin: "jiè", hskLevel: 2,
    isolatedMeaningPt: "fronteira / limite / mundo",
    formationExplanationPt: "Campo de arroz (田) no topo + 介 (divisão) embaixo → os limites que dividem as terras e formam o 'mundo' (世界).",
    components: [
      { symbol: "田", pinyin: "tián", meaningPt: "campo / terra", role: "semântico" },
      { symbol: "介", pinyin: "jiè", meaningPt: "fronteira (fonético)", role: "fonético" }
    ]
  },
  "血": {
    char: "血", pinyin: "xuè", hskLevel: 3,
    isolatedMeaningPt: "sangue",
    formationExplanationPt: "Pictograma de um vaso ritual (皿) com uma gota (丶) de sangue dentro.",
    components: [
      { symbol: "丶", pinyin: "diǎn", meaningPt: "gota", role: "pictográfico" },
      { symbol: "皿", pinyin: "mǐn", meaningPt: "vaso / tigela", role: "pictográfico" }
    ]
  },
  "烟": {
    char: "烟", pinyin: "yān", hskLevel: 2,
    isolatedMeaningPt: "fumaça",
    formationExplanationPt: "Radical de fogo (火) à esquerda + 因 (yīn) à direita → a fumaça que sobe do fogo.",
    components: [
      { symbol: "火", pinyin: "huǒ", meaningPt: "fogo", role: "semântico" },
      { symbol: "因", pinyin: "yīn", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "泪": {
    char: "泪", pinyin: "lèi", hskLevel: 2,
    isolatedMeaningPt: "lágrima",
    formationExplanationPt: "Ideograma expressivo: água (氵) à esquerda + olho (目) à direita → a água que sai dos olhos.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água", role: "semântico" },
      { symbol: "目", pinyin: "mù", meaningPt: "olho", role: "semântico" }
    ]
  },
  "白": {
    char: "白", pinyin: "bái", hskLevel: 1,
    isolatedMeaningPt: "branco / claro / em vão",
    formationExplanationPt: "Pictograma antigo de um grão de arroz descascado ou da luz do sol nascendo, simbolizando a cor branca.",
    components: [
      { symbol: "白", pinyin: "bái", meaningPt: "branco / puro", role: "pictográfico" }
    ]
  },
  "阿": {
    char: "阿", pinyin: "ā", hskLevel: 1,
    isolatedMeaningPt: "prefixo carinhoso em nomes e parentescos",
    formationExplanationPt: "Composto por radical de colina (阝) + 可 (kě) → usado como prefixo afetuoso antes de nomes (ex.: 阿南).",
    components: [
      { symbol: "阝", pinyin: "fù", meaningPt: "colina / encosta", role: "semântico" },
      { symbol: "可", pinyin: "kě", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "表": {
    char: "表", pinyin: "biǎo", hskLevel: 2,
    isolatedMeaningPt: "relógio / superfície / expressar",
    formationExplanationPt: "Mostra pelo (毛) sobre roupa (衣) → a parte externa visível, passando a significar mostrador e relógio (手表).",
    components: [
      { symbol: "衣", pinyin: "yī", meaningPt: "vestimenta (dividido)", role: "semântico" },
      { symbol: "毛", pinyin: "máo", meaningPt: "pelo / superfície externa", role: "semântico" }
    ]
  },
  "瓶": {
    char: "瓶", pinyin: "píng", hskLevel: 2,
    isolatedMeaningPt: "garrafa / frasco / vaso",
    formationExplanationPt: "Composto fono-semântico: 并 (bìng, fonético) à esquerda + 瓦 (cerâmica/barro) à direita → recipiente de vidro ou cerâmica.",
    components: [
      { symbol: "并", pinyin: "bìng", meaningPt: "junto (fonético)", role: "fonético" },
      { symbol: "瓦", pinyin: "wǎ", meaningPt: "cerâmica / telha / recipiente", role: "semântico" }
    ]
  },
  "钱": {
    char: "钱", pinyin: "qián", hskLevel: 1,
    isolatedMeaningPt: "dinheiro / moeda",
    formationExplanationPt: "Radical de metal/ouro (钅) à esquerda + 戋 (jiān, pequeno/fino) à direita → moedas de metal cunhadas.",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal / ouro", role: "semântico" },
      { symbol: "戋", pinyin: "jiān", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "交": {
    char: "交", pinyin: "jiāo", hskLevel: 2,
    isolatedMeaningPt: "entregar / cruzar / trocar",
    formationExplanationPt: "Pictograma de uma pessoa com as pernas cruzadas → ideia de cruzamento, encontro e troca.",
    components: [
      { symbol: "交", pinyin: "jiāo", meaningPt: "cruzar / entregar", role: "pictográfico" }
    ]
  },
  "换": {
    char: "换", pinyin: "huàn", hskLevel: 2,
    isolatedMeaningPt: "trocar / mudar / substituir",
    formationExplanationPt: "Radical de mão (扌) à esquerda + 奂 (huàn) à direita → usar a mão para trocar uma coisa por outra.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "奂", pinyin: "huàn", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "颜": {
    char: "颜", pinyin: "yán", hskLevel: 2,
    isolatedMeaningPt: "cor / semblante / rosto",
    formationExplanationPt: "彦 (yàn, refinado) à esquerda + 页 (cabeça/face) à direita → expressão do rosto e suas tonalidades (颜色 = cor).",
    components: [
      { symbol: "彦", pinyin: "yàn", meaningPt: "elegante (fonético)", role: "fonético" },
      { symbol: "页", pinyin: "yè", meaningPt: "cabeça / rosto", role: "semântico" }
    ]
  },
  "花": {
    char: "花", pinyin: "huā", hskLevel: 1,
    isolatedMeaningPt: "flor / gastar (tempo/dinheiro)",
    formationExplanationPt: "Radical de planta (艹) no topo + 化 (huà, transformar) embaixo → a parte da planta que se transforma e desabrocha.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta / erva", role: "semântico" },
      { symbol: "化", pinyin: "huà", meaningPt: "transformar (fonético)", role: "fonético" }
    ]
  },
  "镜": {
    char: "镜", pinyin: "jìng", hskLevel: 3,
    isolatedMeaningPt: "espelho / lente",
    formationExplanationPt: "Radical de metal (钅) à esquerda + 竟 (jìng) à direita → antigos espelhos chineses eram discos de bronze polido.",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal / bronze", role: "semântico" },
      { symbol: "竟", pinyin: "jìng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "记": {
    char: "记", pinyin: "jì", hskLevel: 2,
    isolatedMeaningPt: "lembrar / anotar / registrar",
    formationExplanationPt: "Radical de fala/palavra (讠) à esquerda + 己 (jǐ, si mesmo) à direita → anotar palavras para lembrar depois.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavra", role: "semântico" },
      { symbol: "己", pinyin: "jǐ", meaningPt: "próprio / si mesmo", role: "fonético" }
    ]
  },
  "忆": {
    char: "忆", pinyin: "yì", hskLevel: 3,
    isolatedMeaningPt: "recordar / memória",
    formationExplanationPt: "Radical de coração/mente (忄) à esquerda + 乙 (yǐ) à direita → trazer lembranças de volta ao coração.",
    components: [
      { symbol: "忄", pinyin: "xīn", meaningPt: "coração / mente", role: "semântico" },
      { symbol: "乙", pinyin: "yǐ", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "左": {
    char: "左", pinyin: "zuǒ", hskLevel: 1,
    isolatedMeaningPt: "esquerda",
    formationExplanationPt: "Mão (𠂇) segurando uma ferramenta de trabalho (工) → originalmente a mão auxiliar esquerda.",
    components: [
      { symbol: "𠂇", pinyin: "shǒu", meaningPt: "mão", role: "pictográfico" },
      { symbol: "工", pinyin: "gōng", meaningPt: "trabalho / instrumento", role: "semântico" }
    ]
  },
  "八": {
    char: "八", pinyin: "bā", hskLevel: 1,
    isolatedMeaningPt: "oito",
    formationExplanationPt: "Dois traços se abrindo para lados opostos → originalmente indicava dividir ao meio, adotado para o número 8.",
    components: [
      { symbol: "八", pinyin: "bā", meaningPt: "divisão simétrica (oito)", role: "pictográfico" }
    ]
  },
  "清": {
    char: "清", pinyin: "qīng", hskLevel: 2,
    isolatedMeaningPt: "limpo / límpido / claro",
    formationExplanationPt: "Radical de água (氵) à esquerda + 青 (qīng, azul-esverdeado/puro) à direita → água cristalina e límpida.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água", role: "semântico" },
      { symbol: "青", pinyin: "qīng", meaningPt: "puro / verde-azulado (fonético)", role: "fonético" }
    ]
  },
  "楚": {
    char: "楚", pinyin: "chǔ", hskLevel: 3,
    isolatedMeaningPt: "nítido / claro / organizado",
    formationExplanationPt: "Bosque (林) no topo + 疋 (pé/base) embaixo → originalmente um arbusto de espinhos; com 清 forma 清楚 ('nítido').",
    components: [
      { symbol: "林", pinyin: "lín", meaningPt: "bosque / árvores", role: "semântico" },
      { symbol: "疋", pinyin: "shū", meaningPt: "base / movimento", role: "estrutural" }
    ]
  },
  "选": {
    char: "选", pinyin: "xuǎn", hskLevel: 2,
    isolatedMeaningPt: "escolher / selecionar",
    formationExplanationPt: "Radical de caminhar/caminho (辶) + 先 (xiān, antes/à frente) → escolher o caminho a seguir.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / caminho", role: "semântico" },
      { symbol: "先", pinyin: "xiān", meaningPt: "adiante (fonético)", role: "fonético" }
    ]
  },
  "择": {
    char: "择", pinyin: "zé", hskLevel: 3,
    isolatedMeaningPt: "escolher / selecionar com cuidado",
    formationExplanationPt: "Radical de mão (扌) à esquerda + 泽 simplificado (睪) à direita → separar e escolher com as mãos.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "泽", pinyin: "zé", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "悔": {
    char: "悔", pinyin: "huǐ", hskLevel: 3,
    isolatedMeaningPt: "arrepender-se / remorso",
    formationExplanationPt: "Radical de coração (忄) à esquerda + 每 (měi, cada/sempre) à direita → sentimento que volta sempre ao coração: arrependimento.",
    components: [
      { symbol: "忄", pinyin: "xīn", meaningPt: "coração / emoção", role: "semântico" },
      { symbol: "每", pinyin: "měi", meaningPt: "cada / sempre (fonético)", role: "fonético" }
    ]
  },
  "改": {
    char: "改", pinyin: "gǎi", hskLevel: 2,
    isolatedMeaningPt: "corrigir / alterar / mudar",
    formationExplanationPt: "己 (si mesmo) à esquerda + 攵 (ação com haste/toque) à direita → corrigir e aprimorar a si próprio.",
    components: [
      { symbol: "己", pinyin: "jǐ", meaningPt: "si mesmo", role: "semântico" },
      { symbol: "攵", pinyin: "pū", meaningPt: "ação / correção", role: "semântico" }
    ]
  },
  "变": {
    char: "变", pinyin: "biàn", hskLevel: 2,
    isolatedMeaningPt: "mudar / transformar-se",
    formationExplanationPt: "Parte superior fonética (亦 simplificado) + 又 (mão/ação) embaixo → transformar o estado de algo.",
    components: [
      { symbol: "亦", pinyin: "yì", meaningPt: "parte superior", role: "estrutural" },
      { symbol: "又", pinyin: "yòu", meaningPt: "mão / ação", role: "semântico" }
    ]
  },
  "乐": {
    char: "乐", pinyin: "lè", hskLevel: 1,
    isolatedMeaningPt: "alegria / feliz (também yuè, 'música')",
    formationExplanationPt: "Pictograma de antigos instrumentos de corda sobre madeira → a música que traz alegria ao coração.",
    components: [
      { symbol: "乐", pinyin: "lè", meaningPt: "instrumento / alegria", role: "pictográfico" }
    ]
  },
  "忙": {
    char: "忙", pinyin: "máng", hskLevel: 1,
    isolatedMeaningPt: "ocupado / com pressa",
    formationExplanationPt: "Radical de coração (忄) à esquerda + 亡 (wáng, perder/fugir) à direita → quando o coração está atarefado demais.",
    components: [
      { symbol: "忄", pinyin: "xīn", meaningPt: "coração / mente", role: "semântico" },
      { symbol: "亡", pinyin: "wáng", meaningPt: "perder (fonético)", role: "fonético" }
    ]
  },
  "苹": {
    char: "苹", pinyin: "píng", hskLevel: 1,
    isolatedMeaningPt: "maçã (em 苹果)",
    formationExplanationPt: "Radical de planta (艹) no topo + 平 (píng, plano/calmo) embaixo → planta e fruta da maçã.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta", role: "semântico" },
      { symbol: "平", pinyin: "píng", meaningPt: "calmo (fonético)", role: "fonético" }
    ]
  },
  "果": {
    char: "果", pinyin: "guǒ", hskLevel: 1,
    isolatedMeaningPt: "fruta / fruto / resultado",
    formationExplanationPt: "Pictograma de uma árvore (木) com um fruto redondo (田) no topo dos galhos.",
    components: [
      { symbol: "田", pinyin: "tián", meaningPt: "fruto redondo nos galhos", role: "pictográfico" },
      { symbol: "木", pinyin: "mù", meaningPt: "árvore", role: "pictográfico" }
    ]
  },
  "亮": {
    char: "亮", pinyin: "liàng", hskLevel: 1,
    isolatedMeaningPt: "luminoso / claro / aceso",
    formationExplanationPt: "Baseado em 高 (alto) sobre 儿 (pessoa/suporte) → luz elevada que ilumina e torna visível.",
    components: [
      { symbol: "亠", pinyin: "tóu", meaningPt: "topo elevado", role: "estrutural" },
      { symbol: "几", pinyin: "jǐ", meaningPt: "suporte inferior", role: "estrutural" }
    ]
  },
  "认": {
    char: "认", pinyin: "rèn", hskLevel: 1,
    isolatedMeaningPt: "reconhecer / admitir",
    formationExplanationPt: "Radical de fala (讠) à esquerda + 人 (rén, pessoa) à direita → reconhecer uma pessoa ou palavra.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavra", role: "semântico" },
      { symbol: "人", pinyin: "rén", meaningPt: "pessoa (fonético)", role: "fonético" }
    ]
  },
  "识": {
    char: "识", pinyin: "shí", hskLevel: 1,
    isolatedMeaningPt: "conhecer / saber / conhecimento",
    formationExplanationPt: "Radical de fala (讠) à esquerda + 只 (zhī) à direita → conhecer pela palavra e pelo estudo.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavra", role: "semântico" },
      { symbol: "只", pinyin: "zhī", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "爱": {
    char: "爱", pinyin: "ài", hskLevel: 1,
    isolatedMeaningPt: "amar / gostar muito",
    formationExplanationPt: "Mão protetora no topo (爫) + amigo (友) embaixo → acolher e cuidar com afeto profundo.",
    components: [
      { symbol: "爫", pinyin: "zhǎo", meaningPt: "mão que acolhe", role: "semântico" },
      { symbol: "友", pinyin: "yǒu", meaningPt: "amigo / afeto", role: "semântico" }
    ]
  },
  "读": {
    char: "读", pinyin: "dú", hskLevel: 1,
    isolatedMeaningPt: "ler / estudar",
    formationExplanationPt: "Radical de fala (讠) à esquerda + 卖 (mài) à direita → pronunciar e ler um texto em voz alta ou mentalmente.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavra", role: "semântico" },
      { symbol: "卖", pinyin: "mài", meaningPt: "componente estrutural", role: "estrutural" }
    ]
  },
  "为": {
    char: "为", pinyin: "wèi", hskLevel: 1,
    isolatedMeaningPt: "por / para / fazer",
    formationExplanationPt: "Originalmente o pictograma de uma mão guiando um elefante → fazer algo por um propósito.",
    components: [
      { symbol: "为", pinyin: "wèi", meaningPt: "agir / por causa de", role: "pictográfico" }
    ]
  },
  "年": {
    char: "年", pinyin: "nián", hskLevel: 1,
    isolatedMeaningPt: "ano / colheita anual",
    formationExplanationPt: "Originalmente mostrava uma pessoa carregando espigas de trigo (禾) → cada colheita marcava a passagem de um ano.",
    components: [
      { symbol: "年", pinyin: "nián", meaningPt: "colheita / ciclo de um ano", role: "pictográfico" }
    ]
  },
  "四": {
    char: "四", pinyin: "sì", hskLevel: 1,
    isolatedMeaningPt: "quatro",
    formationExplanationPt: "Empresto antigo representando o sopro dividido pela boca, consolidado como o numeral 4.",
    components: [
      { symbol: "囗", pinyin: "wéi", meaningPt: "contorno fechado", role: "estrutural" },
      { symbol: "儿", pinyin: "ér", meaningPt: "divisão interna", role: "estrutural" }
    ]
  },
  "十": {
    char: "十", pinyin: "shí", hskLevel: 1,
    isolatedMeaningPt: "dez",
    formationExplanationPt: "Um traço vertical e um horizontal cruzados, simbolizando a contagem completa nos dez dedos.",
    components: [
      { symbol: "十", pinyin: "shí", meaningPt: "dez / totalidade", role: "pictográfico" }
    ]
  },
  "少": {
    char: "少", pinyin: "shǎo", hskLevel: 1,
    isolatedMeaningPt: "pouco / faltar",
    formationExplanationPt: "Baseado em 小 (pequeno) com um traço diagonal cortando → reduzir ainda mais, restar pouco.",
    components: [
      { symbol: "小", pinyin: "xiǎo", meaningPt: "pequeno", role: "semântico" },
      { symbol: "丿", pinyin: "piě", meaningPt: "traço de corte/redução", role: "estrutural" }
    ]
  },
  "第": {
    char: "第", pinyin: "dì", hskLevel: 1,
    isolatedMeaningPt: "prefixo de número ordinal (1º, 2º...)",
    formationExplanationPt: "Radical de bambu (⺮) no topo + 弟 embaixo → originalmente tiras de bambu numeradas em sequência.",
    components: [
      { symbol: "⺮", pinyin: "zhú", meaningPt: "bambu (tiras de registro)", role: "semântico" },
      { symbol: "弟", pinyin: "dì", meaningPt: "sequência (fonético)", role: "fonético" }
    ]
  },
  "二": {
    char: "二", pinyin: "èr", hskLevel: 1,
    isolatedMeaningPt: "dois",
    formationExplanationPt: "Dois traços horizontais paralelos indicando diretamente o número 2.",
    components: [
      { symbol: "二", pinyin: "èr", meaningPt: "dois traços", role: "pictográfico" }
    ]
  },
  "三": {
    char: "三", pinyin: "sān", hskLevel: 1,
    isolatedMeaningPt: "três",
    formationExplanationPt: "Três traços horizontais paralelos indicando o número 3.",
    components: [
      { symbol: "三", pinyin: "sān", meaningPt: "três traços", role: "pictográfico" }
    ]
  },
  "句": {
    char: "句", pinyin: "jù", hskLevel: 2,
    isolatedMeaningPt: "frase / sentença (classificador de falas)",
    formationExplanationPt: "Envoltório curvo (勹) envolvendo 口 (boca) → um conjunto fechado de palavras ditas pela boca: uma frase.",
    components: [
      { symbol: "勹", pinyin: "bāo", meaningPt: "envolver / agrupar", role: "estrutural" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / fala", role: "semântico" }
    ]
  },
  "丝": {
    char: "丝", pinyin: "sī", hskLevel: 2,
    isolatedMeaningPt: "fio de seda / fiozinho / vestígio mínimo",
    formationExplanationPt: "Dois fios retorcidos lado a lado (幺 + 幺) → um fio finíssimo de seda (ex.: 一丝 = um fio/vestígio).",
    components: [
      { symbol: "幺", pinyin: "yāo", meaningPt: "fio fino (duplicado)", role: "pictográfico" }
    ]
  },
  "留": {
    char: "留", pinyin: "liú", hskLevel: 2,
    isolatedMeaningPt: "ficar / deixar / guardar",
    formationExplanationPt: "Campo (田) embaixo + parte superior fonética → permanecer no lugar ou guardar algo sem ir embora.",
    components: [
      { symbol: "卯", pinyin: "mǎo", meaningPt: "abertura (fonético)", role: "fonético" },
      { symbol: "田", pinyin: "tián", meaningPt: "campo / lugar de permanência", role: "semântico" }
    ]
  },
  "大": {
    char: "大", pinyin: "dà", hskLevel: 1,
    isolatedMeaningPt: "grande / alto / intenso",
    formationExplanationPt: "Pictograma de uma pessoa em pé com os dois braços abertos para mostrar grandeza.",
    components: [
      { symbol: "大", pinyin: "dà", meaningPt: "pessoa de braços abertos", role: "pictográfico" }
    ]
  },
  "朵": {
    char: "朵", pinyin: "duǒ", hskLevel: 2,
    isolatedMeaningPt: "classificador de flores e nuvens",
    formationExplanationPt: "Parte superior curva (乃/几) representando pétalas sobre 木 (árvore/ramo) → flor presa ao galho.",
    components: [
      { symbol: "几", pinyin: "jǐ", meaningPt: "copa / pétalas", role: "pictográfico" },
      { symbol: "木", pinyin: "mù", meaningPt: "árvore / ramo", role: "semântico" }
    ]
  },
  "七": {
    char: "七", pinyin: "qī", hskLevel: 1,
    isolatedMeaningPt: "sete",
    formationExplanationPt: "Traço horizontal cortado por uma curva → originalmente indicava cortar, adotado para o número 7.",
    components: [{ symbol: "七", pinyin: "qī", meaningPt: "numeral sete", role: "pictográfico" }]
  },
  "饭": {
    char: "饭", pinyin: "fàn", hskLevel: 1,
    isolatedMeaningPt: "arroz cozido / refeição / comida",
    formationExplanationPt: "Radical de alimento (饣) à esquerda + 反 (fǎn) à direita → refeição básica.",
    components: [
      { symbol: "饣", pinyin: "shí", meaningPt: "alimento", role: "semântico" },
      { symbol: "反", pinyin: "fǎn", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "更": {
    char: "更", pinyin: "gèng", hskLevel: 2,
    isolatedMeaningPt: "ainda mais",
    formationExplanationPt: "Originalmente ligado a mudar ou intensificar algo; usado antes de adjetivos para indicar grau maior.",
    components: [{ symbol: "更", pinyin: "gèng", meaningPt: "intensificação", role: "estrutural" }]
  },
  "贴": {
    char: "贴", pinyin: "tiē", hskLevel: 2,
    isolatedMeaningPt: "colar / grudar / afixar",
    formationExplanationPt: "Radical de concha/valor (贝) à esquerda + 占 (zhān) à direita → fixar um papel ou selo.",
    components: [
      { symbol: "贝", pinyin: "bèi", meaningPt: "valor / selo", role: "semântico" },
      { symbol: "占", pinyin: "zhān", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "抬": {
    char: "抬", pinyin: "tái", hskLevel: 2,
    isolatedMeaningPt: "erguer / levantar",
    formationExplanationPt: "Radical de mão (扌) à esquerda + 台 (tái) à direita → levantar com as mãos ou erguer a cabeça.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "台", pinyin: "tái", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "相": {
    char: "相", pinyin: "xiāng", hskLevel: 2,
    isolatedMeaningPt: "mútuo / observar / aparência",
    formationExplanationPt: "Árvore (木) à esquerda + olho (目) à direita → observar atentamente.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "árvore", role: "semântico" },
      { symbol: "目", pinyin: "mù", meaningPt: "olho", role: "semântico" }
    ]
  },
  "信": {
    char: "信", pinyin: "xìn", hskLevel: 2,
    isolatedMeaningPt: "acreditar / confiança / carta",
    formationExplanationPt: "Ideograma: pessoa (亻) ao lado da palavra (言) → alguém que cumpre a própria palavra inspira confiança.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "言", pinyin: "yán", meaningPt: "palavra / fala", role: "semântico" }
    ]
  },
  "笔": {
    char: "笔", pinyin: "bǐ", hskLevel: 1,
    isolatedMeaningPt: "caneta / pincel de escrita",
    formationExplanationPt: "Bambu (⺮) no topo + pelo (毛) embaixo → pincel chinês feito com cabo de bambu e ponta de pelo.",
    components: [
      { symbol: "⺮", pinyin: "zhú", meaningPt: "bambu", role: "semântico" },
      { symbol: "毛", pinyin: "máo", meaningPt: "pelo", role: "semântico" }
    ]
  },
  "完": {
    char: "完", pinyin: "wán", hskLevel: 1,
    isolatedMeaningPt: "terminar / completo",
    formationExplanationPt: "Teto (宀) sobre 元 (yuán) → estar inteiro sob o mesmo teto, concluído.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / casa", role: "semântico" },
      { symbol: "元", pinyin: "yuán", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "灰": {
    char: "灰", pinyin: "huī", hskLevel: 2,
    isolatedMeaningPt: "cinza / poeira",
    formationExplanationPt: "Mão/penhasco (厂/𠂇) sobre fogo (火) → o pó cinza que resta depois que o fogo apaga.",
    components: [
      { symbol: "𠂇", pinyin: "shǒu", meaningPt: "mão", role: "estrutural" },
      { symbol: "火", pinyin: "huǒ", meaningPt: "fogo", role: "semântico" }
    ]
  },
  "常": {
    char: "常", pinyin: "cháng", hskLevel: 1,
    isolatedMeaningPt: "sempre / frequente / comum",
    formationExplanationPt: "Parte superior fonética (尚) + pano (巾) embaixo → originalmente estandarte comum, passou a significar habitual.",
    components: [
      { symbol: "尚", pinyin: "shàng", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "巾", pinyin: "jīn", meaningPt: "tecido", role: "semântico" }
    ]
  },
  "样": {
    char: "样", pinyin: "yàng", hskLevel: 2,
    isolatedMeaningPt: "jeito / aparência / modelo",
    formationExplanationPt: "Madeira (木) à esquerda + 羊 (yáng) à direita → molde ou forma.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / molde", role: "semântico" },
      { symbol: "羊", pinyin: "yáng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "情": {
    char: "情", pinyin: "qíng", hskLevel: 1,
    isolatedMeaningPt: "sentimento / situação",
    formationExplanationPt: "Coração (忄) à esquerda + 青 (qīng) à direita → os sentimentos que nascem no coração.",
    components: [
      { symbol: "忄", pinyin: "xīn", meaningPt: "coração", role: "semântico" },
      { symbol: "青", pinyin: "qīng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "薄": {
    char: "薄", pinyin: "báo", hskLevel: 2,
    isolatedMeaningPt: "fino / tênue",
    formationExplanationPt: "Planta (艹) no topo + 溥 (pǔ) embaixo → folha fina e delicada.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta", role: "semântico" },
      { symbol: "溥", pinyin: "pǔ", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "极": {
    char: "极", pinyin: "jí", hskLevel: 2,
    isolatedMeaningPt: "extremo / máximo",
    formationExplanationPt: "Madeira (木) à esquerda + 及 (jí) à direita → originalmente a viga mais alta da casa, daí 'extremo'.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / viga", role: "semântico" },
      { symbol: "及", pinyin: "jí", meaningPt: "alcançar (fonético)", role: "fonético" }
    ]
  },
  "乱": {
    char: "乱", pinyin: "luàn", hskLevel: 2,
    isolatedMeaningPt: "confuso / bagunçado",
    formationExplanationPt: "Fios emaranhados sendo desenrolados → confusão ou agitação.",
    components: [
      { symbol: "舌", pinyin: "shé", meaningPt: "língua / parte esquerda", role: "estrutural" },
      { symbol: "乚", pinyin: "yǐ", meaningPt: "traço curvo", role: "estrutural" }
    ]
  },
  "扇": {
    char: "扇", pinyin: "shàn", hskLevel: 2,
    isolatedMeaningPt: "folha de porta / leque (classificador)",
    formationExplanationPt: "Porta (户) envolvendo asas/penas (羽) → folha articulada de porta ou leque de penas.",
    components: [
      { symbol: "户", pinyin: "hù", meaningPt: "porta", role: "semântico" },
      { symbol: "羽", pinyin: "yǔ", meaningPt: "penas / asas", role: "semântico" }
    ]
  },
  "针": {
    char: "针", pinyin: "zhēn", hskLevel: 2,
    isolatedMeaningPt: "ponteiro / agulha",
    formationExplanationPt: "Metal (钅) à esquerda + 十 (shí) à direita → instrumento fino de metal, como agulha ou ponteiro de relógio.",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal", role: "semântico" },
      { symbol: "十", pinyin: "shí", meaningPt: "haste fina", role: "estrutural" }
    ]
  },
  "惊": {
    char: "惊", pinyin: "jīng", hskLevel: 2,
    isolatedMeaningPt: "assustar-se / surpreender-se",
    formationExplanationPt: "Coração (忄) à esquerda + 京 (jīng) à direita → sobressalto no coração.",
    components: [
      { symbol: "忄", pinyin: "xīn", meaningPt: "coração", role: "semântico" },
      { symbol: "京", pinyin: "jīng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "己": {
    char: "己", pinyin: "jǐ", hskLevel: 2,
    isolatedMeaningPt: "próprio / si mesmo",
    formationExplanationPt: "Fio enrolado que identifica o próprio dono → 'si mesmo' (em 自己).",
    components: [{ symbol: "己", pinyin: "jǐ", meaningPt: "si mesmo", role: "pictográfico" }]
  },
  "接": {
    char: "接", pinyin: "jiē", hskLevel: 2,
    isolatedMeaningPt: "receber / conectar",
    formationExplanationPt: "Mão (扌) à esquerda + 妾 (qiè) à direita → estender a mão para receber ou ligar.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "妾", pinyin: "qiè", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "数": {
    char: "数", pinyin: "shǔ", hskLevel: 2,
    isolatedMeaningPt: "contar (shǔ) / número (shù)",
    formationExplanationPt: "Parte esquerda (娄) + ação com haste (攵) à direita → contar e calcular números.",
    components: [
      { symbol: "娄", pinyin: "lóu", meaningPt: "componente estrutural", role: "estrutural" },
      { symbol: "攵", pinyin: "pū", meaningPt: "ação / cálculo", role: "semântico" }
    ]
  },
  "千": {
    char: "千", pinyin: "qiān", hskLevel: 1,
    isolatedMeaningPt: "mil",
    formationExplanationPt: "Baseado em 人 (pessoa) com um traço horizontal contando mil.",
    components: [{ symbol: "千", pinyin: "qiān", meaningPt: "milhar", role: "pictográfico" }]
  },
  "甜": {
    char: "甜", pinyin: "tián", hskLevel: 2,
    isolatedMeaningPt: "doce",
    formationExplanationPt: "Língua (舌) à esquerda + 甘 (gān, doce) à direita → sentir o sabor doce na língua.",
    components: [
      { symbol: "舌", pinyin: "shé", meaningPt: "língua", role: "semântico" },
      { symbol: "甘", pinyin: "gān", meaningPt: "doce", role: "semântico" }
    ]
  },
  "闻": {
    char: "闻", pinyin: "wén", hskLevel: 2,
    isolatedMeaningPt: "cheirar / sentir aroma / ouvir",
    formationExplanationPt: "Orelha (耳) dentro da porta (门) → originalmente escutar notícias; no mandarim moderno significa sentir o cheiro.",
    components: [
      { symbol: "门", pinyin: "mén", meaningPt: "porta", role: "estrutural" },
      { symbol: "耳", pinyin: "ěr", meaningPt: "orelha / sentido", role: "semântico" }
    ]
  },
  "页": {
    char: "页", pinyin: "yè", hskLevel: 2,
    isolatedMeaningPt: "página / folha",
    formationExplanationPt: "Originalmente cabeça humana; hoje usado também como classificador de páginas de livros.",
    components: [{ symbol: "页", pinyin: "yè", meaningPt: "página", role: "pictográfico" }]
  },
  "错": {
    char: "错", pinyin: "cuò", hskLevel: 1,
    isolatedMeaningPt: "errado / erro",
    formationExplanationPt: "Metal (钅) à esquerda + 昔 (xī) à direita → erro ou desencontro.",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal", role: "semântico" },
      { symbol: "昔", pinyin: "xī", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "误": {
    char: "误", pinyin: "wù", hskLevel: 2,
    isolatedMeaningPt: "equívoco / erro",
    formationExplanationPt: "Fala (讠) à esquerda + 吴 (wú) à direita → enganar-se ou cometer equívoco.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala", role: "semântico" },
      { symbol: "吴", pinyin: "wú", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "轻": {
    char: "轻", pinyin: "qīng", hskLevel: 2,
    isolatedMeaningPt: "leve / jovem / suave",
    formationExplanationPt: "Veículo (车) à esquerda + 圣 à direita → carro leve e rápido.",
    components: [
      { symbol: "车", pinyin: "chē", meaningPt: "carro", role: "semântico" },
      { symbol: "圣", pinyin: "shèng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "照": {
    char: "照", pinyin: "zhào", hskLevel: 2,
    isolatedMeaningPt: "iluminar / refletir",
    formationExplanationPt: "Brilho (昭) em cima + fogo (灬) embaixo → luz que ilumina ou reflete no espelho.",
    components: [
      { symbol: "昭", pinyin: "zhāo", meaningPt: "brilhante (fonético)", role: "fonético" },
      { symbol: "灬", pinyin: "huǒ", meaningPt: "fogo / luz", role: "semântico" }
    ]
  },
  "鼻": {
    char: "鼻", pinyin: "bí", hskLevel: 2,
    isolatedMeaningPt: "nariz",
    formationExplanationPt: "自 (antigo pictograma de nariz) no topo + 畀 embaixo → o nariz no centro do rosto.",
    components: [
      { symbol: "自", pinyin: "zì", meaningPt: "nariz (pictograma)", role: "pictográfico" },
      { symbol: "畀", pinyin: "bì", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "全": {
    char: "全", pinyin: "quán", hskLevel: 2,
    isolatedMeaningPt: "inteiro / todo / completo",
    formationExplanationPt: "Cobertura (人) sobre jade (王) → peça inteira e sem falhas.",
    components: [
      { symbol: "人", pinyin: "rén", meaningPt: "cobertura", role: "estrutural" },
      { symbol: "王", pinyin: "wáng", meaningPt: "jade puro", role: "semântico" }
    ]
  },
  "部": {
    char: "部", pinyin: "bù", hskLevel: 2,
    isolatedMeaningPt: "parte / seção",
    formationExplanationPt: "咅 à esquerda + 阝 (cidade/região) à direita → divisão ou parte de um todo.",
    components: [
      { symbol: "咅", pinyin: "pǒu", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "阝", pinyin: "yì", meaningPt: "região", role: "semântico" }
    ]
  },
  "条": {
    char: "条", pinyin: "tiáo", hskLevel: 2,
    isolatedMeaningPt: "classificador de coisas longas / princípios",
    formationExplanationPt: "Ramo fino (攵) sobre árvore (木) → galho comprido, usado para contar objetos longos e princípios (道理).",
    components: [
      { symbol: "攵", pinyin: "pū", meaningPt: "ramo", role: "pictográfico" },
      { symbol: "木", pinyin: "mù", meaningPt: "árvore", role: "semântico" }
    ]
  },
  "捧": {
    char: "捧", pinyin: "pěng", hskLevel: 2,
    isolatedMeaningPt: "segurar com ambas as mãos",
    formationExplanationPt: "Mão (扌) à esquerda + 奉 (fèng, oferecer) à direita → sustentar algo com cuidado nas duas mãos.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "奉", pinyin: "fèng", meaningPt: "oferecer (fonético)", role: "fonético" }
    ]
  },
  "支": {
    char: "支", pinyin: "zhī", hskLevel: 2,
    isolatedMeaningPt: "ramo / classificador de canetas",
    formationExplanationPt: "Mão (又) segurando um ramo de bambu (十) → usado como classificador para objetos finos e longos como canetas.",
    components: [
      { symbol: "十", pinyin: "shí", meaningPt: "ramo de bambu", role: "pictográfico" },
      { symbol: "又", pinyin: "yòu", meaningPt: "mão", role: "semântico" }
    ]
  },
  "棵": {
    char: "棵", pinyin: "kē", hskLevel: 2,
    isolatedMeaningPt: "classificador de árvores e plantas",
    formationExplanationPt: "Árvore (木) à esquerda + 果 (fruto) à direita → classificador específico para árvores e plantas inteiras.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "árvore", role: "semântico" },
      { symbol: "果", pinyin: "guǒ", meaningPt: "fruto (fonético)", role: "fonético" }
    ]
  },
  "右": {
    char: "右", pinyin: "yòu", hskLevel: 1,
    isolatedMeaningPt: "direita",
    formationExplanationPt: "Mão (𠂇) junto à boca (口) → a mão direita, tradicionalmente usada para comer.",
    components: [
      { symbol: "𠂇", pinyin: "shǒu", meaningPt: "mão", role: "pictográfico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" }
    ]
  },
  "话": {
    char: "话", pinyin: "huà", hskLevel: 1,
    isolatedMeaningPt: "fala / palavra / conversa",
    formationExplanationPt: "Composto fono-semântico: radical de fala (讠) à esquerda + língua (舌) à direita → palavras faladas.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavras", role: "semântico" },
      { symbol: "舌", pinyin: "shé", meaningPt: "língua (também fonético)", role: "semântico" }
    ]
  },
  "机": {
    char: "机", pinyin: "jī", hskLevel: 1,
    isolatedMeaningPt: "máquina / aparelho / oportunidade",
    formationExplanationPt: "Radical de madeira (木) à esquerda + componente 几 à direita → originalmente um mecanismo de madeira, hoje qualquer aparelho (como 手机).",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira", role: "semântico" },
      { symbol: "几", pinyin: "jǐ", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "房": {
    char: "房", pinyin: "fáng", hskLevel: 2,
    isolatedMeaningPt: "casa / quarto / cômodo",
    formationExplanationPt: "Composto fono-semântico: radical de porta/abrigo (户) acima + 方 (fonético) abaixo → espaço fechado de uma casa.",
    components: [
      { symbol: "户", pinyin: "hù", meaningPt: "porta / lar", role: "semântico" },
      { symbol: "方", pinyin: "fāng", meaningPt: "direção / quadrado (fonético)", role: "fonético" }
    ]
  },
  "后": {
    char: "后", pinyin: "hòu", hskLevel: 1,
    isolatedMeaningPt: "atrás / depois",
    formationExplanationPt: "Originalmente ligado à ideia de seguir ou estar atrás na ordem; usado hoje para posição traseira e tempo posterior.",
    components: [
      { symbol: "厂", pinyin: "hǎn", meaningPt: "abrigo / inclinação", role: "estrutural" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / comando", role: "semântico" }
    ]
  },
  "租": {
    char: "租", pinyin: "zū", hskLevel: 1,
    isolatedMeaningPt: "alugar / aluguel",
    formationExplanationPt: "Radical de grão/colheita (禾) + 且 (fonético) → originalmente imposto em grãos, hoje 'alugar' (como em 出租车, carro alugado/táxi).",
    components: [
      { symbol: "禾", pinyin: "hé", meaningPt: "cereal / colheita", role: "semântico" },
      { symbol: "且", pinyin: "qiě", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "女": {
    char: "女", pinyin: "nǚ", hskLevel: 1,
    isolatedMeaningPt: "mulher / feminino",
    formationExplanationPt: "Pictograma antigo de uma figura feminina ajoelhada com os braços cruzados.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher", role: "pictográfico" }
    ]
  },
  "衣": {
    char: "衣", pinyin: "yī", hskLevel: 1,
    isolatedMeaningPt: "roupa / vestimenta",
    formationExplanationPt: "Pictograma de uma túnica tradicional com gola no topo e mangas abertas nas laterais.",
    components: [
      { symbol: "衣", pinyin: "yī", meaningPt: "vestimenta", role: "pictográfico" }
    ]
  },
  "块": {
    char: "块", pinyin: "kuài", hskLevel: 1,
    isolatedMeaningPt: "pedaço / unidade monetária (yuan coloquial)",
    formationExplanationPt: "Radical de terra (土) + 夬 (fonético) → torrão de terra, pedaço, e na fala cotidiana a moeda chinesa (块钱).",
    components: [
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra", role: "semântico" },
      { symbol: "夬", pinyin: "guài", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "回": {
    char: "回", pinyin: "huí", hskLevel: 1,
    isolatedMeaningPt: "voltar / retornar / vez",
    formationExplanationPt: "Pictograma de um redemoinho ou movimento circular que retorna ao ponto de origem.",
    components: [
      { symbol: "囗", pinyin: "wéi", meaningPt: "cerco externo", role: "pictográfico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "centro interno", role: "pictográfico" }
    ]
  },
  "东": {
    char: "东", pinyin: "dōng", hskLevel: 1,
    isolatedMeaningPt: "leste / oriente",
    formationExplanationPt: "Forma simplificada de 東, que mostrava o sol (日) nascendo atrás de uma árvore (木) — o ponto cardeal leste.",
    components: [
      { symbol: "东", pinyin: "dōng", meaningPt: "leste", role: "pictográfico" }
    ]
  },
  "九": {
    char: "九", pinyin: "jiǔ", hskLevel: 1,
    isolatedMeaningPt: "nove (9)",
    formationExplanationPt: "Pictograma antigo de um braço dobrado; usado para o número nove.",
    components: [
      { symbol: "九", pinyin: "jiǔ", meaningPt: "nove", role: "pictográfico" }
    ]
  },
  "号": {
    char: "号", pinyin: "hào", hskLevel: 1,
    isolatedMeaningPt: "número / dia do mês / sinal",
    formationExplanationPt: "Boca (口) no topo gritando um sinal ou número → usado para números de endereço, telefone e datas.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / chamar", role: "semântico" },
      { symbol: "丂", pinyin: "kǎo", meaningPt: "som / sopro", role: "estrutural" }
    ]
  },
  "片": {
    char: "片", pinyin: "piàn", hskLevel: 2,
    isolatedMeaningPt: "fatia / lâmina / foto",
    formationExplanationPt: "Pictograma da metade direita de uma tábua de madeira dividida → qualquer superfície fina como folha ou fotografia (照片).",
    components: [
      { symbol: "片", pinyin: "piàn", meaningPt: "lâmina / folha fina", role: "pictográfico" }
    ]
  },
  "声": {
    char: "声", pinyin: "shēng", hskLevel: 2,
    isolatedMeaningPt: "som / voz",
    formationExplanationPt: "Forma simplificada de 聲, associada a instrumentos de percussão de pedra e ao ouvido → som ou voz.",
    components: [
      { symbol: "士", pinyin: "shì", meaningPt: "parte superior", role: "estrutural" },
      { symbol: "尸", pinyin: "shī", meaningPt: "corpo / base", role: "estrutural" }
    ]
  },
  "音": {
    char: "音", pinyin: "yīn", hskLevel: 2,
    isolatedMeaningPt: "som / nota / tom",
    formationExplanationPt: "Derivado de 言 (fala) com um traço dentro da boca (曰) indicando som musical ou voz articulada.",
    components: [
      { symbol: "立", pinyin: "lì", meaningPt: "parte superior", role: "estrutural" },
      { symbol: "日", pinyin: "rì", meaningPt: "boca / ressonância", role: "semântico" }
    ]
  },
  "水": {
    char: "水", pinyin: "shuǐ", hskLevel: 1,
    isolatedMeaningPt: "água / líquido",
    formationExplanationPt: "Pictograma de um rio correndo com gotas laterais.",
    components: [
      { symbol: "水", pinyin: "shuǐ", meaningPt: "água corrente", role: "pictográfico" }
    ]
  },
  "王": {
    char: "王", pinyin: "wáng", hskLevel: 1,
    isolatedMeaningPt: "rei / sobrenome muito comum (Wang)",
    formationExplanationPt: "Ideograma tradicional: três linhas horizontais (céu, humanidade e terra) ligadas por um traço vertical central — aquele que conecta os três reinos.",
    components: [
      { symbol: "三", pinyin: "sān", meaningPt: "céu, humanidade e terra", role: "semântico" },
      { symbol: "丨", pinyin: "gǔn", meaningPt: "eixo vertical conector", role: "estrutural" }
    ]
  },
  "半": {
    char: "半", pinyin: "bàn", hskLevel: 1,
    isolatedMeaningPt: "meio / metade",
    formationExplanationPt: "Ideograma composto: 八 (dividir em dois) sobre 牛 (boi) — originalmente significava dividir ao meio.",
    components: [
      { symbol: "八", pinyin: "bā", meaningPt: "dividir / separar", role: "semântico" },
      { symbol: "牛", pinyin: "niú", meaningPt: "boi (objeto dividido)", role: "semântico" }
    ]
  },
  "楼": {
    char: "楼", pinyin: "lóu", hskLevel: 1,
    isolatedMeaningPt: "prédio / edifício / andar",
    formationExplanationPt: "Composto fono-semântico: radical 木 (madeira, material das construções tradicionais) à esquerda e componente fonético 娄 à direita.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / construção", role: "semântico" },
      { symbol: "娄", pinyin: "lóu", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "纸": {
    char: "纸", pinyin: "zhǐ", hskLevel: 1,
    isolatedMeaningPt: "papel / folha de papel",
    formationExplanationPt: "Composto fono-semântico: radical 纟 (fio/seda, lembrando as fibras usadas na fabricação do papel) à esquerda e 氏 como pista fonética à direita.",
    components: [
      { symbol: "纟", pinyin: "sī", meaningPt: "seda / fibras", role: "semântico" },
      { symbol: "氏", pinyin: "shì", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "窗": {
    char: "窗", pinyin: "chuāng", hskLevel: 2,
    isolatedMeaningPt: "janela",
    formationExplanationPt: "Composto fono-semântico: radical 穴 (caverna/abertura na parede) em cima e 囱 (chaminé/abertura de luz) embaixo.",
    components: [
      { symbol: "穴", pinyin: "xué", meaningPt: "abertura / cavidade", role: "semântico" },
      { symbol: "囱", pinyin: "cōng", meaningPt: "abertura para ar e luz", role: "fonético" }
    ]
  },
  "警": {
    char: "警", pinyin: "jǐng", hskLevel: 2,
    isolatedMeaningPt: "alertar / vigiar / polícia",
    formationExplanationPt: "Composto fono-semântico: 敬 (respeito/atenção vigilante, também pista fonética) em cima e 言 (palavra/aviso) embaixo → avisar com firmeza e vigiar.",
    components: [
      { symbol: "敬", pinyin: "jìng", meaningPt: "atenção / vigilância", role: "fonético" },
      { symbol: "言", pinyin: "yán", meaningPt: "palavra / aviso", role: "semântico" }
    ]
  },
  "察": {
    char: "察", pinyin: "chá", hskLevel: 2,
    isolatedMeaningPt: "observar / investigar / examinar",
    formationExplanationPt: "Composto: 宀 (teto/casa) sobre 祭 (exame cuidadoso/rito) → inspecionar e investigar com atenção.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / recinto", role: "semântico" },
      { symbol: "祭", pinyin: "jì", meaningPt: "rito / exame cuidadoso", role: "fonético" }
    ]
  },
  "抓": {
    char: "抓", pinyin: "zhuā", hskLevel: 2,
    isolatedMeaningPt: "agarrar / segurar / prender",
    formationExplanationPt: "Composto fono-semântico: radical 扌 (mão) à esquerda e 爪 (garra/mão que segura, também fonético) à direita.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "爪", pinyin: "zhǎo", meaningPt: "garra / agarrar", role: "fonético" }
    ]
  },
  "暖": {
    char: "暖", pinyin: "nuǎn", hskLevel: 2,
    isolatedMeaningPt: "quente / aconchegante / morno",
    formationExplanationPt: "Composto fono-semântico: radical 日 (sol/calor) à esquerda e 爰 como componente fonético à direita.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol / calor", role: "semântico" },
      { symbol: "爰", pinyin: "yuán", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "永": {
    char: "永", pinyin: "yǒng", hskLevel: 2,
    isolatedMeaningPt: "eterno / sempre / para sempre",
    formationExplanationPt: "Pictograma antigo de um rio longo e contínuo que nunca para de fluir → simboliza eternidade e permanência.",
    components: [
      { symbol: "永", pinyin: "yǒng", meaningPt: "fluxo contínuo de água", role: "pictográfico" }
    ]
  },
  "西": {
    char: "西", pinyin: "xī", hskLevel: 1,
    isolatedMeaningPt: "oeste",
    formationExplanationPt: "Pictograma original de um pássaro retornando ao ninho ao pôr do sol → associado ao ponto cardeal onde o sol se põe (oeste).",
    components: [
      { symbol: "西", pinyin: "xī", meaningPt: "ninho ao entardecer / oeste", role: "pictográfico" }
    ]
  },
  "五": {
    char: "五", pinyin: "wǔ", hskLevel: 1,
    isolatedMeaningPt: "cinco",
    formationExplanationPt: "Originalmente representado por duas linhas cruzadas em X entre o céu e a terra, simbolizando o número cinco.",
    components: [
      { symbol: "五", pinyin: "wǔ", meaningPt: "numeral cinco", role: "estrutural" }
    ]
  },
  "妈": {
    char: "妈", pinyin: "mā", hskLevel: 1,
    isolatedMeaningPt: "mãe / mamãe",
    formationExplanationPt: "Composto fono-semântico: radical 女 (mulher) à esquerda indicando o sentido e 马 (mǎ, cavalo) à direita fornecendo o som aproximado.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher", role: "semântico" },
      { symbol: "马", pinyin: "mǎ", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "姐": {
    char: "姐", pinyin: "jiě", hskLevel: 1,
    isolatedMeaningPt: "irmã mais velha / senhorita",
    formationExplanationPt: "Composto fono-semântico: radical 女 (mulher) à esquerda e 且 (qiě) à direita como componente fonético.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher", role: "semântico" },
      { symbol: "且", pinyin: "qiě", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "分": {
    char: "分", pinyin: "fēn", hskLevel: 1,
    isolatedMeaningPt: "dividir / minuto / fração",
    formationExplanationPt: "Ideograma composto: 八 (separar em duas partes) sobre 刀 (faca) → cortar e dividir em partes, daí 'minuto' (fração da hora).",
    components: [
      { symbol: "八", pinyin: "bā", meaningPt: "separar / dividir", role: "semântico" },
      { symbol: "刀", pinyin: "dāo", meaningPt: "faca", role: "semântico" }
    ]
  },
  "穿": {
    char: "穿", pinyin: "chuān", hskLevel: 1,
    isolatedMeaningPt: "vestir / atravessar",
    formationExplanationPt: "Composto por 穴 (cavidade/buraco) sobre 牙 (dente) → atravessar uma abertura, evoluindo para 'enfiar o corpo na roupa' (vestir).",
    components: [
      { symbol: "穴", pinyin: "xué", meaningPt: "abertura / cavidade", role: "semântico" },
      { symbol: "牙", pinyin: "yá", meaningPt: "dente / perfurar", role: "semântico" }
    ]
  },
  "放": {
    char: "放", pinyin: "fàng", hskLevel: 1,
    isolatedMeaningPt: "colocar / soltar / pousar",
    formationExplanationPt: "Composto fono-semântico: 方 (fāng) à esquerda como componente fonético e 攵 (mão segurando vara/ação) à direita indicando movimento.",
    components: [
      { symbol: "方", pinyin: "fāng", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "攵", pinyin: "pū", meaningPt: "ação manual", role: "semântico" }
    ]
  },
  "停": {
    char: "停", pinyin: "tíng", hskLevel: 2,
    isolatedMeaningPt: "parar / estacionar / pausar",
    formationExplanationPt: "Composto fono-semântico: radical 亻 (pessoa) à esquerda e 亭 (tíng, pavilhão de descanso na estrada) à direita → parar para descansar.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "亭", pinyin: "tíng", meaningPt: "pavilhão / componente fonético", role: "fonético" }
    ]
  },
  "客": {
    char: "客", pinyin: "kè", hskLevel: 1,
    isolatedMeaningPt: "hóspede / visitante / passageiro / cliente",
    formationExplanationPt: "Composto: 宀 (teto/casa) sobre 各 (cada um / chegar à porta) → pessoa de fora que chega sob o teto, um visitante ou passageiro.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / casa", role: "semântico" },
      { symbol: "各", pinyin: "gè", meaningPt: "chegar / componente fonético", role: "fonético" }
    ]
  },
  "敲": {
    char: "敲", pinyin: "qiāo", hskLevel: 2,
    isolatedMeaningPt: "bater (na porta / na janela)",
    formationExplanationPt: "Composto fono-semântico: 高 (gāo, alto) à esquerda como base fonética e 攴 (ação de bater com a mão) à direita.",
    components: [
      { symbol: "高", pinyin: "gāo", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "攴", pinyin: "pū", meaningPt: "bater com a mão", role: "semântico" }
    ]
  },
  "脸": {
    char: "脸", pinyin: "liǎn", hskLevel: 2,
    isolatedMeaningPt: "rosto / face",
    formationExplanationPt: "Composto fono-semântico: radical 月 (肉, carne/parte do corpo) à esquerda e 佥 à direita como componente fonético.",
    components: [
      { symbol: "月", pinyin: "ròu", meaningPt: "corpo / carne", role: "semântico" },
      { symbol: "佥", pinyin: "qiān", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "落": {
    char: "落", pinyin: "luò", hskLevel: 2,
    isolatedMeaningPt: "cair / pousar (chuva, folhas)",
    formationExplanationPt: "Composto fono-semântico: radical 艹 (plantas/folhas) no topo e 洛 (luò) abaixo indicando som e movimento de queda.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "plantas / folhas", role: "semântico" },
      { symbol: "洛", pinyin: "luò", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "哭": {
    char: "哭", pinyin: "kū", hskLevel: 2,
    isolatedMeaningPt: "chorar",
    formationExplanationPt: "Ideograma expressivo: dois 口 (bocas/gritos) sobre 犬 (cão) → som alto de choro e lamento.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / voz", role: "semântico" },
      { symbol: "犬", pinyin: "quǎn", meaningPt: "cão (uivo/lamento)", role: "semântico" }
    ]
  },
  "总": {
    char: "总", pinyin: "zǒng", hskLevel: 2,
    isolatedMeaningPt: "sempre / no total / invariavelmente",
    formationExplanationPt: "Composto: parte superior indicando reunião/conjunto sobre 心 (coração/mente) → algo sempre presente na mente ou no conjunto.",
    components: [
      { symbol: "兑", pinyin: "duì", meaningPt: "conjunto / componente estrutural", role: "estrutural" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / mente", role: "semântico" }
    ]
  },
  "零": {
    char: "零", pinyin: "líng", hskLevel: 1,
    isolatedMeaningPt: "zero / gotas finas de chuva",
    formationExplanationPt: "Composto fono-semântico: radical de chuva (雨) no topo + 令 (lìng, dando o som líng) embaixo → originalmente gotas dispersas de chuva, passou a designar o número zero.",
    components: [
      { symbol: "雨", pinyin: "yǔ", meaningPt: "chuva / gotas", role: "semântico" },
      { symbol: "令", pinyin: "lìng", meaningPt: "componente fonético (líng)", role: "fonético" }
    ]
  },
  "器": {
    char: "器", pinyin: "qì", hskLevel: 3,
    isolatedMeaningPt: "aparelho / instrumento / recipiente",
    formationExplanationPt: "Quatro recipientes/bocas (口) guardados por um cão (犬) no centro → utensílios valiosos e, hoje, aparelhos e máquinas (机器人 = robô).",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "recipientes / aberturas", role: "pictográfico" },
      { symbol: "犬", pinyin: "quǎn", meaningPt: "cão de guarda", role: "semântico" }
    ]
  },
  "未": {
    char: "未", pinyin: "wèi", hskLevel: 3,
    isolatedMeaningPt: "ainda não / futuro",
    formationExplanationPt: "Árvore (木) com um ramo novo brotando no topo → algo que ainda vai crescer e acontecer; em 未来 (futuro = o que ainda está por vir).",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "árvore com broto novo", role: "pictográfico" }
    ]
  },
  "危": {
    char: "危", pinyin: "wēi", hskLevel: 3,
    isolatedMeaningPt: "perigo / alto e arriscado",
    formationExplanationPt: "Uma pessoa (⺈) no alto de um penhasco (厂) com outra encolhida abaixo (厄) → posição precária e perigosa (危险).",
    components: [
      { symbol: "⺈", pinyin: "rén", meaningPt: "pessoa no topo", role: "pictográfico" },
      { symbol: "厂", pinyin: "hǎn", meaningPt: "penhasco", role: "semântico" }
    ]
  },
  "险": {
    char: "险", pinyin: "xiǎn", hskLevel: 3,
    isolatedMeaningPt: "perigoso / íngreme / risco",
    formationExplanationPt: "Radical de colina/terreno acidentado (阝) à esquerda + 佥 (fonético) à direita → passagem estreita e arriscada nas montanhas.",
    components: [
      { symbol: "阝", pinyin: "fù", meaningPt: "colina / desfiladeiro", role: "semântico" },
      { symbol: "佥", pinyin: "qiān", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "铁": {
    char: "铁", pinyin: "tiě", hskLevel: 2,
    isolatedMeaningPt: "ferro / metal duro",
    formationExplanationPt: "Radical de metal (钅) à esquerda + 失 à direita → metal resistente usado em trilhos (地铁 = metrô) e portas blindadas (铁门).",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal", role: "semântico" },
      { symbol: "失", pinyin: "shī", meaningPt: "componente estrutural", role: "estrutural" }
    ]
  },
  "金": {
    char: "金", pinyin: "jīn", hskLevel: 2,
    isolatedMeaningPt: "metal / ouro",
    formationExplanationPt: "Pictograma de pepitas de metal enterradas sob a terra (土) com um teto/cobertura acima → metal e ouro (金属 = metal).",
    components: [
      { symbol: "人", pinyin: "rén", meaningPt: "cobertura / mina", role: "pictográfico" },
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra com pepitas", role: "semântico" }
    ]
  },
  "冰": {
    char: "冰", pinyin: "bīng", hskLevel: 2,
    isolatedMeaningPt: "gelo / gelado",
    formationExplanationPt: "Radical de cristal de gelo (冫) + 水 (água) → água congelada, gelo (冰冷 = frio como gelo).",
    components: [
      { symbol: "冫", pinyin: "bīng", meaningPt: "cristal de gelo", role: "semântico" },
      { symbol: "水", pinyin: "shuǐ", meaningPt: "água", role: "semântico" }
    ]
  },
  "灭": {
    char: "灭", pinyin: "miè", hskLevel: 2,
    isolatedMeaningPt: "apagar / extinguir",
    formationExplanationPt: "Ideograma direto: uma tampa/barra (一) colocada sobre o fogo (火) para sufocá-lo → apagar luz ou fogo.",
    components: [
      { symbol: "一", pinyin: "yī", meaningPt: "tampa que abafa", role: "semântico" },
      { symbol: "火", pinyin: "huǒ", meaningPt: "fogo / luz", role: "semântico" }
    ]
  },
  "闪": {
    char: "闪", pinyin: "shǎn", hskLevel: 2,
    isolatedMeaningPt: "piscar / lampejar / esquivar-se rápido",
    formationExplanationPt: "Uma pessoa (人) passando rapidamente por uma porta (门) → brilho ou movimento instantâneo, como um piscar de luz.",
    components: [
      { symbol: "门", pinyin: "mén", meaningPt: "porta", role: "semântico" },
      { symbol: "人", pinyin: "rén", meaningPt: "pessoa passando rápido", role: "semântico" }
    ]
  },
  "光": {
    char: "光", pinyin: "guāng", hskLevel: 2,
    isolatedMeaningPt: "luz / brilho / raio",
    formationExplanationPt: "Fogo/chama (火 simplificado) no topo de uma pessoa ajoelhada (儿) → luz que ilumina o ambiente (红光 = luz vermelha, 蓝光 = luz azul).",
    components: [
      { symbol: "小", pinyin: "huǒ", meaningPt: "chama / raios de luz", role: "semântico" },
      { symbol: "兀", pinyin: "wù", meaningPt: "pessoa iluminada", role: "pictográfico" }
    ]
  },
  "屏": {
    char: "屏", pinyin: "píng", hskLevel: 2,
    isolatedMeaningPt: "tela / biombo / painel",
    formationExplanationPt: "Radical de abrigo/estrutura (尸) + 并 (bìng, fonético) → painel divisor e, hoje, tela eletrônica (屏幕).",
    components: [
      { symbol: "尸", pinyin: "shī", meaningPt: "estrutura / abrigo", role: "semântico" },
      { symbol: "并", pinyin: "bìng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "幕": {
    char: "幕", pinyin: "mù", hskLevel: 2,
    isolatedMeaningPt: "cortina / tela de projeção",
    formationExplanationPt: "莫 (mò, fonético) sobre 巾 (tecido/pano) → cortina de palco e tela de exibição (屏幕).",
    components: [
      { symbol: "莫", pinyin: "mò", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "巾", pinyin: "jīn", meaningPt: "tecido / pano", role: "semântico" }
    ]
  },
  "码": {
    char: "码", pinyin: "mǎ", hskLevel: 2,
    isolatedMeaningPt: "código / número / dígito",
    formationExplanationPt: "Radical de pedra (石, fichas antigas de contagem) + 马 (mǎ, fonético) → número ou código (密码 = senha).",
    components: [
      { symbol: "石", pinyin: "shí", meaningPt: "pedra / ficha de contagem", role: "semântico" },
      { symbol: "马", pinyin: "mǎ", meaningPt: "componente fonético (mǎ)", role: "fonético" }
    ]
  },
  "司": {
    char: "司", pinyin: "sī", hskLevel: 2,
    isolatedMeaningPt: "administrar / departamento / companhia",
    formationExplanationPt: "Uma boca (口) emitindo ordens dentro de um recinto → gerenciar ou administrar (公司 = empresa).",
    components: [
      { symbol: "𠃌", pinyin: "sī", meaningPt: "recinto / autoridade", role: "estrutural" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / comando", role: "semântico" }
    ]
  },
  "公": {
    char: "公", pinyin: "gōng", hskLevel: 2,
    isolatedMeaningPt: "público / comum / justo",
    formationExplanationPt: "八 (dividir igualmente) sobre 厶 (privado) → dividir o privado para todos, tornando-o público (公司 = empresa).",
    components: [
      { symbol: "八", pinyin: "bā", meaningPt: "dividir igualmente", role: "semântico" },
      { symbol: "厶", pinyin: "sī", meaningPt: "privado", role: "semântico" }
    ]
  },
  "修": {
    char: "修", pinyin: "xiū", hskLevel: 2,
    isolatedMeaningPt: "consertar / reparar / aperfeiçoar",
    formationExplanationPt: "攸 (yōu, fonético) + 彡 (três traços de acabamento/polimento) → restaurar e consertar (修电脑 = consertar computador).",
    components: [
      { symbol: "攸", pinyin: "yōu", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "彡", pinyin: "shān", meaningPt: "polimento / acabamento", role: "semântico" }
    ]
  },
  "键": {
    char: "键", pinyin: "jiàn", hskLevel: 2,
    isolatedMeaningPt: "tecla / pino / chave mecânica",
    formationExplanationPt: "Radical de metal (钅) + 建 (jiàn, fonético) → originalmente pino metálico de trava; hoje tecla de computador.",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal", role: "semântico" },
      { symbol: "建", pinyin: "jiàn", meaningPt: "componente fonético (jiàn)", role: "fonético" }
    ]
  },
  "梯": {
    char: "梯", pinyin: "tī", hskLevel: 2,
    isolatedMeaningPt: "escada / degrau",
    formationExplanationPt: "Radical de madeira (木) + 弟 (dì, fonético) → escada de degraus (楼梯 = escada, 电梯 = elevador).",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira", role: "semântico" },
      { symbol: "弟", pinyin: "dì", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "盯": {
    char: "盯", pinyin: "dīng", hskLevel: 2,
    isolatedMeaningPt: "fitar / encarar fixamente",
    formationExplanationPt: "Radical de olho (目) + 丁 (dīng, fonético) → cravar o olhar em um ponto sem piscar.",
    components: [
      { symbol: "目", pinyin: "mù", meaningPt: "olho", role: "semântico" },
      { symbol: "丁", pinyin: "dīng", meaningPt: "componente fonético (dīng)", role: "fonético" }
    ]
  },
  "撞": {
    char: "撞", pinyin: "zhuàng", hskLevel: 2,
    isolatedMeaningPt: "colidir / bater com força",
    formationExplanationPt: "Radical de mão/ação física (扌) + 童 (tóng, fonético) → empurrar ou chocar-se bruscamente contra algo.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão / impacto", role: "semântico" },
      { symbol: "童", pinyin: "tóng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "躲": {
    char: "躲", pinyin: "duǒ", hskLevel: 2,
    isolatedMeaningPt: "esconder-se / desviar-se",
    formationExplanationPt: "Radical de corpo (身) + 朵 (duǒ, fonético) → recolher o corpo para se esconder ou esquivar.",
    components: [
      { symbol: "身", pinyin: "shēn", meaningPt: "corpo", role: "semântico" },
      { symbol: "朵", pinyin: "duǒ", meaningPt: "componente fonético (duǒ)", role: "fonético" }
    ]
  },
  "醒": {
    char: "醒", pinyin: "xǐng", hskLevel: 2,
    isolatedMeaningPt: "acordar / despertar",
    formationExplanationPt: "Radical 酉 (vaso de vinho, originalmente despertar da embriaguez) + 星 (xīng, fonético) → recobrar a consciência, acordar.",
    components: [
      { symbol: "酉", pinyin: "yǒu", meaningPt: "despertar / clareza", role: "semântico" },
      { symbol: "星", pinyin: "xīng", meaningPt: "componente fonético (xǐng)", role: "fonético" }
    ]
  },
  "帮": {
    char: "帮", pinyin: "bāng", hskLevel: 2,
    isolatedMeaningPt: "ajudar / auxiliar",
    formationExplanationPt: "邦 (bāng, fonético) sobre 巾 (pano/faixa) → originalmente reforçar a borda de um sapato; hoje significa ajudar e apoiar.",
    components: [
      { symbol: "邦", pinyin: "bāng", meaningPt: "componente fonético (bāng)", role: "fonético" },
      { symbol: "巾", pinyin: "jīn", meaningPt: "faixa / apoio", role: "semântico" }
    ]
  },
  "秒": {
    char: "秒", pinyin: "miǎo", hskLevel: 2,
    isolatedMeaningPt: "segundo (de tempo)",
    formationExplanationPt: "Radical de grão/cereal (禾) + 少 (pequeno/pouco) → originalmente a ponta minúscula de uma espiga; passou a designar a menor fração usual de tempo, o segundo.",
    components: [
      { symbol: "禾", pinyin: "hé", meaningPt: "espiga de cereal", role: "semântico" },
      { symbol: "少", pinyin: "shǎo", meaningPt: "pequeno / mínimo", role: "semântico" }
    ]
  },
  "浣": {
    char: "浣", pinyin: "huàn", hskLevel: 1,
    isolatedMeaningPt: "lavar (usado em 浣熊 'guaxinim')",
    formationExplanationPt: "Composto fono-semântico: radical de água (氵) à esquerda + 完 (wán, fonético) → originalmente lavar roupas na água; junto com 熊 forma 浣熊 ('urso que lava a comida', o guaxinim).",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água", role: "semântico" },
      { symbol: "完", pinyin: "wán", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "熊": {
    char: "熊", pinyin: "xióng", hskLevel: 1,
    isolatedMeaningPt: "urso (usado em 浣熊市 'Raccoon City')",
    formationExplanationPt: "Parte superior 能 (forma antiga de urso forte) + quatro gotas abaixo (灬, fogo/força vital) → originalmente um urso forte e ágil; com 浣 significa guaxinim (Raccoon).",
    components: [
      { symbol: "能", pinyin: "néng", meaningPt: "corpo forte do urso", role: "pictográfico" },
      { symbol: "灬", pinyin: "huǒ", meaningPt: "patas / energia vital", role: "semântico" }
    ]
  },
  "市": {
    char: "市", pinyin: "shì", hskLevel: 1,
    isolatedMeaningPt: "cidade / mercado",
    formationExplanationPt: "Pictograma estilizado de uma praça comercial ou tenda de mercado (亠 + 巾 'pano/tenda') → local onde pessoas se reúnem para comprar e viver, cidade.",
    components: [
      { symbol: "亠", pinyin: "tóu", meaningPt: "telhado / cobertura", role: "estrutural" },
      { symbol: "巾", pinyin: "jīn", meaningPt: "tenda de mercado", role: "semântico" }
    ]
  },
  "昂": {
    char: "昂", pinyin: "áng", hskLevel: 1,
    isolatedMeaningPt: "erguido / elevado / usado no nome Leon (里昂)",
    formationExplanationPt: "Sol (日) no alto sobre 卬 (pessoa olhando para cima) → erguer a cabeça com coragem; usado foneticamente no nome 里昂 (Leon).",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol / altura", role: "semântico" },
      { symbol: "卬", pinyin: "áng", meaningPt: "olhar para cima (fonético)", role: "fonético" }
    ]
  },
  "克": {
    char: "克", pinyin: "kè", hskLevel: 1,
    isolatedMeaningPt: "superar / grama / usado no nome Claire (克莱尔)",
    formationExplanationPt: "Pictograma antigo de um guerreiro usando elmo pesado sobre os ombros → suportar ou vencer desafios; também usado na transcrição de 克莱尔 (Claire).",
    components: [
      { symbol: "十", pinyin: "shí", meaningPt: "elmo / peso superior", role: "pictográfico" },
      { symbol: "兄", pinyin: "xiōng", meaningPt: "pessoa embaixo sustentando", role: "pictográfico" }
    ]
  },
  "莱": {
    char: "莱", pinyin: "lái", hskLevel: 1,
    isolatedMeaningPt: "erva silvestre / usado em nomes estrangeiros",
    formationExplanationPt: "Radical de planta/erva (艹) acima + 来 (lái, fonético) → originalmente um tipo de planta silvestre; muito comum em transliterações como 克莱尔 (Claire).",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta / erva", role: "semântico" },
      { symbol: "来", pinyin: "lái", meaningPt: "componente fonético (lái)", role: "fonético" }
    ]
  },
  "尔": {
    char: "尔", pinyin: "ěr", hskLevel: 1,
    isolatedMeaningPt: "tu / assim / usado em nomes (克莱尔)",
    formationExplanationPt: "Forma simplificada de um antigo tear ou adorno simétrico; usado como som 'er' em nomes ocidentais como 克莱尔 (Claire).",
    components: [
      { symbol: "⺈", pinyin: "dāo", meaningPt: "topo inclinado", role: "estrutural" },
      { symbol: "小", pinyin: "xiǎo", meaningPt: "simetria inferior", role: "estrutural" }
    ]
  },
  "马": {
    char: "马", pinyin: "mǎ", hskLevel: 1,
    isolatedMeaningPt: "cavalo / usado no nome Marvin (马文)",
    formationExplanationPt: "Pictograma clássico de um cavalo visto de perfil, com crina, costas e patas em movimento; também usado como sobrenome e no nome 马文 (Marvin).",
    components: [
      { symbol: "马", pinyin: "mǎ", meaningPt: "silhueta do cavalo", role: "pictográfico" }
    ]
  },
  "文": {
    char: "文", pinyin: "wén", hskLevel: 1,
    isolatedMeaningPt: "escrita / cultura / texto",
    formationExplanationPt: "Pictograma antigo de uma pessoa com marcas ou tatuagens no peito → evoluiu para significar padrão, escrita, cultura e parte do nome 马文 (Marvin).",
    components: [
      { symbol: "文", pinyin: "wén", meaningPt: "padrão traçado / escrita", role: "pictográfico" }
    ]
  },
  "伞": {
    char: "伞", pinyin: "sǎn", hskLevel: 2,
    isolatedMeaningPt: "guarda-chuva / sombrinha",
    formationExplanationPt: "Pictograma perfeitamente visual de um guarda-chuva aberto: o topo em 人 forma a cúpula, os traços internos são as hastes e o traço vertical central é o cabo.",
    components: [
      { symbol: "人", pinyin: "rén", meaningPt: "cúpula do guarda-chuva", role: "pictográfico" },
      { symbol: "十", pinyin: "shí", meaningPt: "cabo e armação", role: "pictográfico" }
    ]
  },
  "医": {
    char: "医", pinyin: "yī", hskLevel: 1,
    isolatedMeaningPt: "medicina / curar / médico",
    formationExplanationPt: "Mostra uma flecha (矢) guardada dentro de uma caixa/aljava (匚) → originalmente o estojo de instrumentos do curandeiro para tratar ferimentos.",
    components: [
      { symbol: "匚", pinyin: "fāng", meaningPt: "caixa / estojo médico", role: "semântico" },
      { symbol: "矢", pinyin: "shǐ", meaningPt: "flecha / instrumento", role: "semântico" }
    ]
  },
  "院": {
    char: "院", pinyin: "yuàn", hskLevel: 1,
    isolatedMeaningPt: "pátio / instituição / hospital (医院)",
    formationExplanationPt: "Radical de muro/colina (阝) + 完 (wán, completo/cercado) → edifício murado com pátio interno, usado em 医院 (hospital).",
    components: [
      { symbol: "阝", pinyin: "fù", meaningPt: "muro / construção", role: "semântico" },
      { symbol: "完", pinyin: "wán", meaningPt: "completo / som (yuàn)", role: "fonético" }
    ]
  },
  "病": {
    char: "病", pinyin: "bìng", hskLevel: 1,
    isolatedMeaningPt: "doença / ficar doente",
    formationExplanationPt: "Radical de doença/cama (疒, pessoa deitada em uma maca) envolvendo 丙 (bǐng, fonético) → estar acamado ou doente.",
    components: [
      { symbol: "疒", pinyin: "nè", meaningPt: "cama de enfermo / doença", role: "semântico" },
      { symbol: "丙", pinyin: "bǐng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "药": {
    char: "药", pinyin: "yào", hskLevel: 1,
    isolatedMeaningPt: "remédio / erva medicinal",
    formationExplanationPt: "Radical de planta/erva (艹) acima + 约 (yuē, fonético) → originalmente ervas usadas para curar doenças; hoje significa qualquer remédio.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "erva / planta medicinal", role: "semântico" },
      { symbol: "约", pinyin: "yuē", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "局": {
    char: "局", pinyin: "jú", hskLevel: 2,
    isolatedMeaningPt: "departamento / delegacia (警察局)",
    formationExplanationPt: "Representa um espaço restrito ou repartição oficial com normas e decisões; usado em 警察局 (delegacia de polícia).",
    components: [
      { symbol: "尸", pinyin: "shī", meaningPt: "abrigo / repartição", role: "estrutural" },
      { symbol: "句", pinyin: "jù", meaningPt: "comando / palavra oficial", role: "semântico" }
    ]
  },
  "钥": {
    char: "钥", pinyin: "yào", hskLevel: 2,
    isolatedMeaningPt: "chave (primeira sílaba de 钥匙)",
    formationExplanationPt: "Radical de metal (钅) à esquerda + 月 (yuè, fonético) → instrumento metálico usado para abrir trancas.",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal", role: "semântico" },
      { symbol: "月", pinyin: "yuè", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "匙": {
    char: "匙", pinyin: "shi", hskLevel: 2,
    isolatedMeaningPt: "colher / chave (钥匙)",
    formationExplanationPt: "Combina 是 (shì, fonético) e 匕 (colher/lâmina pequena) → originalmente colher de metal; junto com 钥 forma 钥匙 (chave).",
    components: [
      { symbol: "是", pinyin: "shì", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "匕", pinyin: "bǐ", meaningPt: "colher / peça metálica", role: "semântico" }
    ]
  },
  "怪": {
    char: "怪", pinyin: "guài", hskLevel: 3,
    isolatedMeaningPt: "estranho / monstruoso (怪物)",
    formationExplanationPt: "Radical de coração/sentimento (忄) + 圣 (shèng) → aquilo que causa espanto ou estranheza na mente, como um monstro.",
    components: [
      { symbol: "忄", pinyin: "xīn", meaningPt: "coração / espanto", role: "semântico" },
      { symbol: "圣", pinyin: "shèng", meaningPt: "força / componente estrutural", role: "estrutural" }
    ]
  },
  "物": {
    char: "物", pinyin: "wù", hskLevel: 3,
    isolatedMeaningPt: "coisa / ser / criatura (怪物)",
    formationExplanationPt: "Radical de boi/animal (牜) + 勿 (wù, fonético) → originalmente gado de várias cores; passou a significar qualquer objeto ou criatura.",
    components: [
      { symbol: "牜", pinyin: "niú", meaningPt: "animal / ser vivo", role: "semântico" },
      { symbol: "勿", pinyin: "wù", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "毒": {
    char: "毒", pinyin: "dú", hskLevel: 3,
    isolatedMeaningPt: "veneno / tóxico / vírus (病毒)",
    formationExplanationPt: "Parte superior 生/主 (erva que cresce densa) + 母 (mãe/origem) → originalmente erva venenosa; unido a 病 forma 病毒 (vírus).",
    components: [
      { symbol: "龶", pinyin: "shēng", meaningPt: "planta crescendo", role: "semântico" },
      { symbol: "母", pinyin: "mǔ", meaningPt: "origem / fonte", role: "estrutural" }
    ]
  },
  "枪": {
    char: "枪", pinyin: "qiāng", hskLevel: 3,
    isolatedMeaningPt: "arma de fogo / lança",
    formationExplanationPt: "Radical de madeira (木) + 仓 (cāng, fonético) → originalmente lança de madeira; hoje designa arma de fogo (como pistola ou rifle).",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / coronha", role: "semântico" },
      { symbol: "仓", pinyin: "cāng", meaningPt: "componente fonético (cāng/qiāng)", role: "fonético" }
    ]
  },
  "实": {
    char: "实", pinyin: "shí", hskLevel: 3,
    isolatedMeaningPt: "real / concreto / experimento (实验室)",
    formationExplanationPt: "Teto de casa (宀) cobrindo 头 (cabeça/conteúdo pleno) → casa cheia de bens reais; indica realidade e prática.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / recinto", role: "semântico" },
      { symbol: "头", pinyin: "tóu", meaningPt: "conteúdo concreto", role: "estrutural" }
    ]
  },
  "验": {
    char: "验", pinyin: "yàn", hskLevel: 3,
    isolatedMeaningPt: "testar / examinar / verificar",
    formationExplanationPt: "Radical de cavalo (马) + 佥 (qiān, fonético) → originalmente testar a força de um cavalo; hoje significa testar em laboratório.",
    components: [
      { symbol: "马", pinyin: "mǎ", meaningPt: "cavalo / prova prática", role: "semântico" },
      { symbol: "佥", pinyin: "qiān", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "室": {
    char: "室", pinyin: "shì", hskLevel: 3,
    isolatedMeaningPt: "sala / câmara (实验室)",
    formationExplanationPt: "Teto (宀) sobre 至 (chegar/parar) → local coberto onde se chega e trabalha, uma sala específica.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / sala", role: "semântico" },
      { symbol: "至", pinyin: "zhì", meaningPt: "chegar / abrigo", role: "semântico" }
    ]
  },
  "锁": {
    char: "锁", pinyin: "suǒ", hskLevel: 2,
    isolatedMeaningPt: "trancar / fechadura / cadeado",
    formationExplanationPt: "Radical de metal (钅) + 贝/小 (pequeno fecho metálico) → corrente ou fechadura de metal que tranca uma porta.",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal", role: "semântico" },
      { symbol: "贝", pinyin: "bèi", meaningPt: "peça de fecho", role: "estrutural" }
    ]
  },
  "死": {
    char: "死", pinyin: "sǐ", hskLevel: 2,
    isolatedMeaningPt: "morrer / morto",
    formationExplanationPt: "Radical de osso quebrado (歹) + 匕 (pessoa caída) → uma pessoa diante dos restos mortais; significa morte.",
    components: [
      { symbol: "歹", pinyin: "dǎi", meaningPt: "osso / morte", role: "semântico" },
      { symbol: "匕", pinyin: "bǐ", meaningPt: "pessoa inclinada", role: "pictográfico" }
    ]
  },
  "痛": {
    char: "痛", pinyin: "tòng", hskLevel: 2,
    isolatedMeaningPt: "dor / doer",
    formationExplanationPt: "Radical de doença (疒) envolvendo 甬 (yǒng, fonético) → sensação aguda de dor física ou emocional.",
    components: [
      { symbol: "疒", pinyin: "nè", meaningPt: "doença / mal-estar", role: "semântico" },
      { symbol: "甬", pinyin: "yǒng", meaningPt: "componente fonético (yǒng/tòng)", role: "fonético" }
    ]
  },
  "跳": {
    char: "跳", pinyin: "tiào", hskLevel: 2,
    isolatedMeaningPt: "pular / saltar",
    formationExplanationPt: "Radical de pé (⻊) à esquerda + 兆 (zhào, fonético) → usar os pés para saltar ou pular.",
    components: [
      { symbol: "⻊", pinyin: "zú", meaningPt: "pé / movimento das pernas", role: "semântico" },
      { symbol: "兆", pinyin: "zhào", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "咬": {
    char: "咬", pinyin: "yǎo", hskLevel: 2,
    isolatedMeaningPt: "morder",
    formationExplanationPt: "Radical de boca (口) à esquerda + 交 (jiāo, cruzar os dentes / fonético) → fechar os dentes com força sobre algo, morder.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / dentes", role: "semântico" },
      { symbol: "交", pinyin: "jiāo", meaningPt: "cruzar / componente fonético", role: "fonético" }
    ]
  },
  "逃": {
    char: "逃", pinyin: "táo", hskLevel: 2,
    isolatedMeaningPt: "fugir / escapar",
    formationExplanationPt: "Radical de caminhar/correr (辶) + 兆 (zhào, fonético) → afastar-se correndo depressa para escapar de um perigo.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "movimento / fuga", role: "semântico" },
      { symbol: "兆", pinyin: "zhào", meaningPt: "componente fonético (táo)", role: "fonético" }
    ]
  },
  "管": {
    char: "管", pinyin: "guǎn", hskLevel: 2,
    isolatedMeaningPt: "cuidar / importar-se / gerenciar",
    formationExplanationPt: "Radical de bambu (竹) acima + 官 (guān, oficial/fonético) → originalmente flauta de bambu; evoluiu para significar administrar ou importar-se com algo.",
    components: [
      { symbol: "竹", pinyin: "zhú", meaningPt: "bambu", role: "semântico" },
      { symbol: "官", pinyin: "guān", meaningPt: "componente fonético (guǎn)", role: "fonético" }
    ]
  },
  "狗": {
    char: "狗", pinyin: "gǒu", hskLevel: 1,
    isolatedMeaningPt: "cachorro / cão",
    formationExplanationPt: "Radical de animal/cão (犭) à esquerda + 句 (jù, fonético) → animal doméstico de quatro patas, cachorro.",
    components: [
      { symbol: "犭", pinyin: "quǎn", meaningPt: "animal / quadrúpede", role: "semântico" },
      { symbol: "句", pinyin: "jù", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "烧": {
    char: "烧", pinyin: "shāo", hskLevel: 2,
    isolatedMeaningPt: "queimar / incendiar",
    formationExplanationPt: "Radical de fogo (火) à esquerda + 尧 (yáo, fonético) → colocar fogo ou arder em chamas.",
    components: [
      { symbol: "火", pinyin: "huǒ", meaningPt: "fogo / chama", role: "semântico" },
      { symbol: "尧", pinyin: "yáo", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "罗": {
    char: "罗", pinyin: "luó", hskLevel: 2,
    isolatedMeaningPt: "rede / sobrenome Luo (usado em nomes estrangeiros)",
    formationExplanationPt: "Radical 罒 (rede) acima de 夕 (crepúsculo) → originalmente uma rede para capturar pássaros; muito usado na transcrição fonética de nomes como 保罗 (Paul).",
    components: [
      { symbol: "罒", pinyin: "wǎng", meaningPt: "rede", role: "semântico" },
      { symbol: "夕", pinyin: "xī", meaningPt: "crepúsculo / noite", role: "estrutural" }
    ]
  },
  "萨": {
    char: "萨", pinyin: "sà", hskLevel: 3,
    isolatedMeaningPt: "sílaba fonética 'Sa' (usada em nomes estrangeiros)",
    formationExplanationPt: "Radical de planta (艹) + 产 → caractere tradicionalmente usado em transcrições fonéticas, como 萨拉 (Sarah).",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta / erva", role: "estrutural" },
      { symbol: "产", pinyin: "chǎn", meaningPt: "produzir / parte estrutural", role: "estrutural" }
    ]
  },
  "玛": {
    char: "玛", pinyin: "mǎ", hskLevel: 3,
    isolatedMeaningPt: "ágata / sílaba fonética 'Ma'",
    formationExplanationPt: "Radical de jade (王) + fonético 马 (mǎ) → pedra ágata; muito usado para transcrever nomes femininos como 玛丽 (Mary).",
    components: [
      { symbol: "王", pinyin: "yù", meaningPt: "jade / pedra preciosa", role: "semântico" },
      { symbol: "马", pinyin: "mǎ", meaningPt: "cavalo (som mǎ)", role: "fonético" }
    ]
  },
  "丽": {
    char: "丽", pinyin: "lì", hskLevel: 2,
    isolatedMeaningPt: "belo / gracioso",
    formationExplanationPt: "Forma simplificada de 麗 (originalmente dois chifres de cervo em par harmonioso) → beleza e elegância; usado em 玛丽 (Mary).",
    components: [
      { symbol: "一", pinyin: "yī", meaningPt: "linha superior", role: "estrutural" },
      { symbol: "丽", pinyin: "lì", meaningPt: "par simétrico / beleza", role: "pictográfico" }
    ]
  },
  "彼": {
    char: "彼", pinyin: "bǐ", hskLevel: 3,
    isolatedMeaningPt: "aquele / outro (também fonético em nomes)",
    formationExplanationPt: "Radical de passo (彳) + fonético 皮 (pí) → ir para o outro lado; usado em 彼得 (Peter).",
    components: [
      { symbol: "彳", pinyin: "chì", meaningPt: "passo / caminhar", role: "semântico" },
      { symbol: "皮", pinyin: "pí", meaningPt: "pele (base fonética)", role: "fonético" }
    ]
  },
  "邻": {
    char: "邻", pinyin: "lín", hskLevel: 2,
    isolatedMeaningPt: "vizinho / próximo",
    formationExplanationPt: "Fonético 令 (lìng) + radical de cidade/bairro (阝 à direita) → aquele que mora no mesmo quarteirão, vizinho.",
    components: [
      { symbol: "令", pinyin: "lìng", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "阝", pinyin: "yì", meaningPt: "vila / localidade", role: "semântico" }
    ]
  },
  "居": {
    char: "居", pinyin: "jū", hskLevel: 2,
    isolatedMeaningPt: "morar / residir",
    formationExplanationPt: "Radical 尸 (corpo/abrigo) + 古 (gǔ, fonético) → assentar-se e morar em um lugar.",
    components: [
      { symbol: "尸", pinyin: "shī", meaningPt: "corpo sentado / abrigo", role: "semântico" },
      { symbol: "古", pinyin: "gǔ", meaningPt: "antigo (base fonética)", role: "fonético" }
    ]
  },
  "奶": {
    char: "奶", pinyin: "nǎi", hskLevel: 1,
    isolatedMeaningPt: "leite / avó paterna / senhora idosa",
    formationExplanationPt: "Radical de mulher (女) + fonético 乃 (nǎi) → figura feminina materna ou leite.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher", role: "semântico" },
      { symbol: "乃", pinyin: "nǎi", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "丈": {
    char: "丈", pinyin: "zhàng", hskLevel: 2,
    isolatedMeaningPt: "medida antiga / homem adulto (em 丈夫, marido)",
    formationExplanationPt: "Representa uma mão segurando uma vara de medição → unidade de medida e, por extensão, homem crescido.",
    components: [
      { symbol: "丈", pinyin: "zhàng", meaningPt: "vara de medir / adulto", role: "pictográfico" }
    ]
  },
  "夫": {
    char: "夫", pinyin: "fū", hskLevel: 2,
    isolatedMeaningPt: "homem / marido",
    formationExplanationPt: "大 (homem de braços abertos) + traço no topo (grampo de cabelo usado por homens adultos na China antiga) → homem adulto, marido.",
    components: [
      { symbol: "大", pinyin: "dà", meaningPt: "pessoa grande", role: "pictográfico" },
      { symbol: "一", pinyin: "yī", meaningPt: "grampo de adulto", role: "semântico" }
    ]
  },
  "新": {
    char: "新", pinyin: "xīn", hskLevel: 1,
    isolatedMeaningPt: "novo / recente",
    formationExplanationPt: "亲 (madeira/fonético) + 斤 (machado) → originalmente cortar madeira fresca; passou a significar 'novo'.",
    components: [
      { symbol: "亲", pinyin: "qīn", meaningPt: "base fonética", role: "fonético" },
      { symbol: "斤", pinyin: "jīn", meaningPt: "machado", role: "semântico" }
    ]
  },
  "视": {
    char: "视", pinyin: "shì", hskLevel: 1,
    isolatedMeaningPt: "olhar / visão / tela",
    formationExplanationPt: "Radical 礻 (sinal/manifestação) + 见 (ver) → observar atentamente; usado em 电视 (televisão).",
    components: [
      { symbol: "礻", pinyin: "shì", meaningPt: "sinal / mostrar", role: "semântico" },
      { symbol: "见", pinyin: "jiàn", meaningPt: "ver / enxergar", role: "semântico" }
    ]
  },
  "味": {
    char: "味", pinyin: "wèi", hskLevel: 2,
    isolatedMeaningPt: "sabor / gosto / cheiro",
    formationExplanationPt: "Radical de boca (口) + fonético 未 (wèi) → o gosto percebido pela boca ou um cheiro marcante.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" },
      { symbol: "未", pinyin: "wèi", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "道": {
    char: "道", pinyin: "dào", hskLevel: 1,
    isolatedMeaningPt: "caminho / via / sentido",
    formationExplanationPt: "Radical de caminhar (辶) + 首 (cabeça/início) → o caminho por onde se segue; também entra em 知道 (saber) e 味道 (gosto/cheiro).",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / estrada", role: "semântico" },
      { symbol: "首", pinyin: "shǒu", meaningPt: "cabeça / direção", role: "semântico" }
    ]
  },
  "吐": {
    char: "吐", pinyin: "tǔ", hskLevel: 3,
    isolatedMeaningPt: "cuspir / expelir pela boca",
    formationExplanationPt: "Radical de boca (口) + fonético 土 (tǔ) → colocar para fora pela boca.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" },
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra (som tǔ)", role: "fonético" }
    ]
  },
  "扔": {
    char: "扔", pinyin: "rēng", hskLevel: 2,
    isolatedMeaningPt: "jogar / arremessar",
    formationExplanationPt: "Radical de mão (扌) + 乃 (componente estrutural/fonético) → lançar algo com a mão.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "乃", pinyin: "nǎi", meaningPt: "componente estrutural", role: "estrutural" }
    ]
  },
  "筒": {
    char: "筒", pinyin: "tǒng", hskLevel: 3,
    isolatedMeaningPt: "tubo / cilindro (como em 手电筒, lanterna)",
    formationExplanationPt: "Radical de bambu (竹) + fonético 同 (tóng) → tubo oco de bambu ou metal.",
    components: [
      { symbol: "竹", pinyin: "zhú", meaningPt: "bambu / objeto tubular", role: "semântico" },
      { symbol: "同", pinyin: "tóng", meaningPt: "mesmo (som tóng)", role: "fonético" }
    ]
  },
  "指": {
    char: "指", pinyin: "zhǐ", hskLevel: 2,
    isolatedMeaningPt: "dedo / apontar",
    formationExplanationPt: "Radical de mão (扌) + fonético 旨 (zhǐ) → o dedo da mão ou o ato de apontar.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "旨", pinyin: "zhǐ", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "廊": {
    char: "廊", pinyin: "láng", hskLevel: 3,
    isolatedMeaningPt: "corredor / galeria coberta",
    formationExplanationPt: "Radical de teto/construção (广) + fonético 郎 (láng) → passagem coberta dentro de um prédio.",
    components: [
      { symbol: "广", pinyin: "guǎng", meaningPt: "teto / edificação", role: "semântico" },
      { symbol: "郎", pinyin: "láng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "发": {
    char: "发", pinyin: "fā", hskLevel: 2,
    isolatedMeaningPt: "emitir / iniciar / enviar",
    formationExplanationPt: "Forma simplificada de 發 (disparar uma flecha) → dar partida, emitir som ou desencadear uma ação.",
    components: [
      { symbol: "发", pinyin: "fā", meaningPt: "disparar / dar partida", role: "semântico" }
    ]
  },
  "松": {
    char: "松", pinyin: "sōng", hskLevel: 2,
    isolatedMeaningPt: "solto / relaxar / pinheiro",
    formationExplanationPt: "Radical de madeira (木) + 公 (gōng) → árvore de pinheiro e, em uso moderno, 'soltar / relaxar' (松开).",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / árvore", role: "semântico" },
      { symbol: "公", pinyin: "gōng", meaningPt: "base fonética", role: "fonético" }
    ]
  },
  "办": {
    char: "办", pinyin: "bàn", hskLevel: 2,
    isolatedMeaningPt: "resolver / tratar de / fazer",
    formationExplanationPt: "力 (força) com dois pontos laterais (suor/esforço) → empregar esforço para resolver um problema.",
    components: [
      { symbol: "力", pinyin: "lì", meaningPt: "força / esforço", role: "semântico" },
      { symbol: "丶", pinyin: "diǎn", meaningPt: "gotas de esforço", role: "estrutural" }
    ]
  },
  "法": {
    char: "法", pinyin: "fǎ", hskLevel: 2,
    isolatedMeaningPt: "método / lei / maneira",
    formationExplanationPt: "Radical de água (氵) + 去 (ir/seguir) → aquilo que flui de forma nivelada e justa: lei ou método (办法).",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água (nível/equilíbrio)", role: "semântico" },
      { symbol: "去", pinyin: "qù", meaningPt: "ir / remover", role: "semântico" }
    ]
  },
  "湿": {
    char: "湿", pinyin: "shī", hskLevel: 2,
    isolatedMeaningPt: "molhado / úmido",
    formationExplanationPt: "Radical de água (氵) + 显 (aparecer/visível) → superfície coberta de água, molhada pela chuva.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água", role: "semântico" },
      { symbol: "显", pinyin: "xiǎn", meaningPt: "visível / evidente", role: "estrutural" }
    ]
  },
  "六": {
    char: "六", pinyin: "liù", hskLevel: 1,
    isolatedMeaningPt: "seis (6)",
    formationExplanationPt: "Algarismo chinês para o número seis, derivado de um antigo pictograma de cabana/teto.",
    components: [
      { symbol: "六", pinyin: "liù", meaningPt: "número seis", role: "pictográfico" }
    ]
  },
  "把": {
    char: "把", pinyin: "bǎ", hskLevel: 2,
    isolatedMeaningPt: "classificador para chaves/objetos com cabo; partícula de objeto",
    formationExplanationPt: "Radical de mão (扌) + fonético 巴 (bā) → segurar com a mão; usado como classificador (一把钥匙) e marcador de objeto anteposto.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "巴", pinyin: "bā", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "耳": {
    char: "耳", pinyin: "ěr", hskLevel: 2,
    isolatedMeaningPt: "orelha / ouvido",
    formationExplanationPt: "Pictograma estilizado de uma orelha humana.",
    components: [
      { symbol: "耳", pinyin: "ěr", meaningPt: "orelha", role: "pictográfico" }
    ]
  },
  "汗": {
    char: "汗", pinyin: "hàn", hskLevel: 2,
    isolatedMeaningPt: "suor",
    formationExplanationPt: "Radical de água (氵) + fonético 干 (gān) → líquido que sai pela pele com calor ou medo.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água / líquido", role: "semântico" },
      { symbol: "干", pinyin: "gān", meaningPt: "base fonética", role: "fonético" }
    ]
  },
  "爬": {
    char: "爬", pinyin: "pá", hskLevel: 2,
    isolatedMeaningPt: "subir / escalar / rastejar",
    formationExplanationPt: "Radical de garra (爪) + fonético 巴 (bā) → subir usando mãos e pés, como subir escadas íngremes.",
    components: [
      { symbol: "爪", pinyin: "zhǎo", meaningPt: "garra / mão que agarra", role: "semântico" },
      { symbol: "巴", pinyin: "bā", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "推": {
    char: "推", pinyin: "tuī", hskLevel: 2,
    isolatedMeaningPt: "empurrar",
    formationExplanationPt: "Radical de mão (扌) + 隹 (pássaro/componente estrutural) → exercer força para frente com as mãos.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "隹", pinyin: "zhuī", meaningPt: "componente estrutural", role: "estrutural" }
    ]
  },
  "抖": {
    char: "抖", pinyin: "dǒu", hskLevel: 3,
    isolatedMeaningPt: "tremer / sacudir",
    formationExplanationPt: "Radical de mão (扌) + fonético 斗 (dǒu) → vibrar ou tremer de frio ou medo (发抖).",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "斗", pinyin: "dǒu", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "奇": {
    char: "奇", pinyin: "qí", hskLevel: 2,
    isolatedMeaningPt: "estranho / incomum / maravilhoso",
    formationExplanationPt: "大 (grande) + 可 (kě, fonético) → algo fora do comum, singular (奇怪).",
    components: [
      { symbol: "大", pinyin: "dà", meaningPt: "grande / notável", role: "semântico" },
      { symbol: "可", pinyin: "kě", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "卫": {
    char: "卫", pinyin: "wèi", hskLevel: 1,
    isolatedMeaningPt: "guardar / proteger / defender",
    formationExplanationPt: "Forma simplificada de 衛 (que originalmente mostrava passos patrulhando uma cidade) → sentido de guardar e proteger; usado no nome 大卫 (David).",
    components: [
      { symbol: "卫", pinyin: "wèi", meaningPt: "proteção / guarda", role: "pictográfico" }
    ]
  },
  "娜": {
    char: "娜", pinyin: "nà", hskLevel: 1,
    isolatedMeaningPt: "graciosa / elegante (usado em nomes femininos)",
    formationExplanationPt: "Composto fono-semântico: radical 女 (mulher) à esquerda + 那 (nà) à direita indicando a pronúncia → usado em nomes como 安娜 (Anna).",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher / feminino", role: "semântico" },
      { symbol: "那", pinyin: "nà", meaningPt: "componente fonético (nà)", role: "fonético" }
    ]
  },
  "米": {
    char: "米", pinyin: "mǐ", hskLevel: 1,
    isolatedMeaningPt: "arroz / grão / metro",
    formationExplanationPt: "Pictograma antigo representando grãos de arroz separados por uma cruz central → significa arroz, metro e entra na transcrição de nomes como 米娅 (Mia).",
    components: [
      { symbol: "米", pinyin: "mǐ", meaningPt: "grãos de arroz", role: "pictográfico" }
    ]
  },
  "娅": {
    char: "娅", pinyin: "yà", hskLevel: 1,
    isolatedMeaningPt: "elegante / sílaba fonética 'Ya' (usada em nomes femininos)",
    formationExplanationPt: "Composto fono-semântico: radical 女 (mulher) à esquerda + 亚 (yà) à direita dando o som → muito usado em nomes femininos como 米娅 (Mia).",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher / feminino", role: "semântico" },
      { symbol: "亚", pinyin: "yà", meaningPt: "componente fonético (yà)", role: "fonético" }
    ]
  },
  "汤": {
    char: "汤", pinyin: "tāng", hskLevel: 1,
    isolatedMeaningPt: "sopa / água quente (também usado em nomes estrangeiros)",
    formationExplanationPt: "Composto fono-semântico: radical 氵 (água) à esquerda + 扬 simplificado (场/汤) à direita → originalmente água quente/sopa; usado na transcrição de 汤姆 (Tom).",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água / líquido", role: "semântico" },
      { symbol: "𠃓", pinyin: "yáng", meaningPt: "componente estrutural/fonético", role: "fonético" }
    ]
  },
  "姆": {
    char: "姆", pinyin: "mǔ", hskLevel: 1,
    isolatedMeaningPt: "ama / sílaba fonética 'Mu' (usada em nomes)",
    formationExplanationPt: "Composto fono-semântico: radical 女 (mulher) à esquerda + 母 (mǔ, mãe) à direita indicando o som → usado na transcrição de nomes como 汤姆 (Tom).",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher", role: "semântico" },
      { symbol: "母", pinyin: "mǔ", meaningPt: "mãe (som mǔ)", role: "fonético" }
    ]
  },
  "线": {
    char: "线", pinyin: "xiàn", hskLevel: 2,
    isolatedMeaningPt: "fio / linha / cabo",
    formationExplanationPt: "Composto fono-semântico: radical 纟 (seda/fio têxtil) à esquerda + 戋 (jiān, pequeno/fino) à direita indicando som e delicadeza → fio, linha ou cabo elétrico.",
    components: [
      { symbol: "纟", pinyin: "sī", meaningPt: "seda / fio", role: "semântico" },
      { symbol: "戋", pinyin: "jiān", meaningPt: "pequeno / componente fonético", role: "fonético" }
    ]
  },
  "杰": {
    char: "杰", pinyin: "jié", hskLevel: 1,
    isolatedMeaningPt: "notável / excelente / usado em nomes",
    formationExplanationPt: "Forma simplificada de 傑: 木 (árvore) sobre 灬 (fogo, quatro pontos), evocando destaque e brilho.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "árvore / madeira", role: "semântico" },
      { symbol: "灬", pinyin: "huǒ", meaningPt: "fogo / energia", role: "semântico" }
    ]
  },
  "都": {
    char: "都", pinyin: "dōu", hskLevel: 1,
    isolatedMeaningPt: "todos / tudo / capital",
    formationExplanationPt: "Composto fono-semântico: 者 (zhě, fonético) à esquerda + 阝 (邑, cidade) à direita → originalmente 'capital'; por extensão, 'reunir tudo / todos'.",
    components: [
      { symbol: "者", pinyin: "zhě", meaningPt: "aquele que / fonético", role: "fonético" },
      { symbol: "阝 (邑)", pinyin: "yì", meaningPt: "cidade / território", role: "semântico" }
    ]
  },
  "辆": {
    char: "辆", pinyin: "liàng", hskLevel: 1,
    isolatedMeaningPt: "classificador para veículos",
    formationExplanationPt: "Composto fono-semântico: radical 车 (veículo/carro) à esquerda + 两 (liǎng, par de rodas / fonético) à direita → classificador de carros.",
    components: [
      { symbol: "车", pinyin: "chē", meaningPt: "carro / veículo", role: "semântico" },
      { symbol: "两", pinyin: "liǎng", meaningPt: "dois / par", role: "fonético" }
    ]
  },
  "怎": {
    char: "怎", pinyin: "zěn", hskLevel: 1,
    isolatedMeaningPt: "como / por quê",
    formationExplanationPt: "Composto fono-semântico: 乍 (zhà, fonético) sobre 心 (coração/mente) → questionar na mente: 'como?'.",
    components: [
      { symbol: "乍", pinyin: "zhà", meaningPt: "repentino / fonético", role: "fonético" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / mente", role: "semântico" }
    ]
  },
  "些": {
    char: "些", pinyin: "xiē", hskLevel: 1,
    isolatedMeaningPt: "alguns / um pouco",
    formationExplanationPt: "Composto de 此 (cǐ, isto/aqui) sobre 二 (dois) → pequena quantidade indefinida ('alguns').",
    components: [
      { symbol: "此", pinyin: "cǐ", meaningPt: "este / isto", role: "fonético" },
      { symbol: "二", pinyin: "èr", meaningPt: "dois / pluralidade", role: "semântico" }
    ]
  },
  "钟": {
    char: "钟", pinyin: "zhōng", hskLevel: 1,
    isolatedMeaningPt: "relógio / sino / minuto (em 分钟)",
    formationExplanationPt: "Composto fono-semântico: radical 钅 (metal) à esquerda + 中 (zhōng, centro / fonético) à direita → sino de metal; hoje também relógio.",
    components: [
      { symbol: "钅", pinyin: "jīn", meaningPt: "metal", role: "semântico" },
      { symbol: "中", pinyin: "zhōng", meaningPt: "centro / fonético", role: "fonético" }
    ]
  },
  "突": {
    char: "突", pinyin: "tū", hskLevel: 2,
    isolatedMeaningPt: "repentino / avançar de súbito",
    formationExplanationPt: "Composto ideográfico: 穴 (caverna/toca) sobre 犬 (cão) → um cão saindo de repente da toca.",
    components: [
      { symbol: "穴", pinyin: "xué", meaningPt: "caverna / abertura", role: "semântico" },
      { symbol: "犬", pinyin: "quǎn", meaningPt: "cão", role: "semântico" }
    ]
  },
  "然": {
    char: "然", pinyin: "rán", hskLevel: 2,
    isolatedMeaningPt: "assim / certamente / sufixo adverbial",
    formationExplanationPt: "Composto de 月 (carne) + 犬 (cão) sobre 灬 (fogo) → originalmente 'assar carne'; hoje usado como sufixo ('de repente', 'naturalmente').",
    components: [
      { symbol: "月+犬", pinyin: "", meaningPt: "carne", role: "semântico" },
      { symbol: "灬", pinyin: "huǒ", meaningPt: "fogo", role: "semântico" }
    ]
  },
  "从": {
    char: "从", pinyin: "cóng", hskLevel: 2,
    isolatedMeaningPt: "de / desde / seguir",
    formationExplanationPt: "Pictograma duplicado: duas pessoas (人 + 人) caminhando uma atrás da outra → 'seguir' e 'a partir de'.",
    components: [
      { symbol: "人", pinyin: "rén", meaningPt: "pessoa (frente)", role: "pictográfico" },
      { symbol: "人", pinyin: "rén", meaningPt: "pessoa (atrás)", role: "pictográfico" }
    ]
  },
  "能": {
    char: "能", pinyin: "néng", hskLevel: 1,
    isolatedMeaningPt: "poder / ser capaz de",
    formationExplanationPt: "Originalmente pictograma de um urso forte; por extensão de força e capacidade, passou a significar 'poder / ser capaz'.",
    components: [
      { symbol: "厶+月", pinyin: "", meaningPt: "cabeça e corpo", role: "pictográfico" },
      { symbol: "匕+匕", pinyin: "", meaningPt: "patas / garras", role: "pictográfico" }
    ]
  },
  "可": {
    char: "可", pinyin: "kě", hskLevel: 1,
    isolatedMeaningPt: "poder / permitir / mas",
    formationExplanationPt: "Composto de 口 (boca) + 丁 (formato de suporte/som) → originalmente cantar/exalar aprovação; hoje 'permitir / poder'.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / fala", role: "semântico" },
      { symbol: "丁", pinyin: "dīng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "坏": {
    char: "坏", pinyin: "huài", hskLevel: 2,
    isolatedMeaningPt: "quebrado / estragado / ruim",
    formationExplanationPt: "Composto: radical 土 (terra) à esquerda + 不 (não) à direita → originalmente terra não cozida/frágil; hoje 'quebrado / ruim'.",
    components: [
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / barro", role: "semântico" },
      { symbol: "不", pinyin: "bù", meaningPt: "não", role: "estrutural" }
    ]
  },
  "听": {
    char: "听", pinyin: "tīng", hskLevel: 1,
    isolatedMeaningPt: "ouvir / escutar",
    formationExplanationPt: "Composto moderno simplificado: 口 (boca) + 斤 (machado, usado foneticamente) → escutar atentamente o que alguém diz.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / som", role: "semântico" },
      { symbol: "斤", pinyin: "jīn", meaningPt: "machado (fonético)", role: "fonético" }
    ]
  },
  "助": {
    char: "助", pinyin: "zhù", hskLevel: 2,
    isolatedMeaningPt: "ajudar / auxiliar",
    formationExplanationPt: "Composto fono-semântico: 且 (qiě, fonético) à esquerda + 力 (força) à direita → emprestar força para ajudar.",
    components: [
      { symbol: "且", pinyin: "qiě", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "力", pinyin: "lì", meaningPt: "força", role: "semântico" }
    ]
  },
  "谁": {
    char: "谁", pinyin: "shéi", hskLevel: 1,
    isolatedMeaningPt: "quem",
    formationExplanationPt: "Composto fono-semântico: radical 讠 (fala/palavra) à esquerda + 隹 (zhuī, pássaro / fonético) à direita → perguntar 'quem?'.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavra", role: "semântico" },
      { symbol: "隹", pinyin: "zhuī", meaningPt: "pássaro (fonético)", role: "fonético" }
    ]
  },
  "别": {
    char: "别", pinyin: "bié", hskLevel: 2,
    isolatedMeaningPt: "não (imperativo) / outro / separar",
    formationExplanationPt: "Composto de ossos (呙/另) + 刂 (faca) → separar com faca; por extensão, 'outro' e 'não faça!'.",
    components: [
      { symbol: "另", pinyin: "lìng", meaningPt: "separado / outro", role: "semântico" },
      { symbol: "刂", pinyin: "dāo", meaningPt: "faca", role: "semântico" }
    ]
  },
  "男": {
    char: "男", pinyin: "nán", hskLevel: 1,
    isolatedMeaningPt: "homem / masculino",
    formationExplanationPt: "Composto ideográfico: 田 (campo agrícola) sobre 力 (força) → quem trabalha com força no campo: homem.",
    components: [
      { symbol: "田", pinyin: "tián", meaningPt: "campo de cultivo", role: "semântico" },
      { symbol: "力", pinyin: "lì", meaningPt: "força", role: "semântico" }
    ]
  },
  "像": {
    char: "像", pinyin: "xiàng", hskLevel: 2,
    isolatedMeaningPt: "parecer / imagem / estátua",
    formationExplanationPt: "Composto fono-semântico: radical 亻 (pessoa) à esquerda + 象 (xiàng, elefante / imagem) à direita → imagem ou semelhança.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "象", pinyin: "xiàng", meaningPt: "elefante / forma", role: "fonético" }
    ]
  },
  "腿": {
    char: "腿", pinyin: "tuǐ", hskLevel: 2,
    isolatedMeaningPt: "perna",
    formationExplanationPt: "Composto fono-semântico: radical 月 (肉, corpo/carne) à esquerda + 退 (tuì, recuar / fonético) à direita → parte do corpo que se move: perna.",
    components: [
      { symbol: "月 (肉)", pinyin: "ròu", meaningPt: "carne / parte do corpo", role: "semântico" },
      { symbol: "退", pinyin: "tuì", meaningPt: "recuar (fonético)", role: "fonético" }
    ]
  },
  "疼": {
    char: "疼", pinyin: "téng", hskLevel: 2,
    isolatedMeaningPt: "doer / sentir dor",
    formationExplanationPt: "Composto fono-semântico: radical 疒 (doença/mal-estar) envolvendo 冬 (dōng, inverno / fonético) → dor física.",
    components: [
      { symbol: "疒", pinyin: "nì", meaningPt: "doença / sintoma", role: "semântico" },
      { symbol: "冬", pinyin: "dōng", meaningPt: "inverno (fonético)", role: "fonético" }
    ]
  },
  "做": {
    char: "做", pinyin: "zuò", hskLevel: 1,
    isolatedMeaningPt: "fazer / fabricar / trabalhar como",
    formationExplanationPt: "Composto fono-semântico: radical 亻 (pessoa) à esquerda + 故 (gù, causa/antigo / fonético) à direita → pessoa agindo: fazer.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "故", pinyin: "gù", meaningPt: "causa / antigo (fonético)", role: "fonético" }
    ]
  },
  "让": {
    char: "让", pinyin: "ràng", hskLevel: 2,
    isolatedMeaningPt: "deixar / permitir / ceder",
    formationExplanationPt: "Composto fono-semântico: radical 讠 (fala) à esquerda + 上 (shàng, cima / fonético) à direita → ceder ou permitir com palavras.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / palavra", role: "semântico" },
      { symbol: "上", pinyin: "shàng", meaningPt: "acima (fonético)", role: "fonético" }
    ]
  },
  "离": {
    char: "离", pinyin: "lí", hskLevel: 2,
    isolatedMeaningPt: "deixar / separar-se / distância",
    formationExplanationPt: "Pictograma antigo de criatura/rede simplificado com 离 → afastar-se ou separar-se de um lugar.",
    components: [
      { symbol: "亠+凶", pinyin: "", meaningPt: "parte superior", role: "estrutural" },
      { symbol: "禸", pinyin: "", meaningPt: "rastro / base", role: "estrutural" }
    ]
  },
  "知": {
    char: "知", pinyin: "zhī", hskLevel: 1,
    isolatedMeaningPt: "saber / conhecer",
    formationExplanationPt: "Composto ideográfico: 矢 (flecha, rápida e precisa) + 口 (boca) → falar com precisão, saber.",
    components: [
      { symbol: "矢", pinyin: "shǐ", meaningPt: "flecha", role: "semântico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / fala", role: "semântico" }
    ]
  },
  "以": {
    char: "以", pinyin: "yǐ", hskLevel: 1,
    isolatedMeaningPt: "com / por meio de / usado em 可以, 以前",
    formationExplanationPt: "Originalmente pessoa carregando algo; hoje usado como preposição/morfema em palavras como 可以 (poder) e 以前 (antes).",
    components: [
      { symbol: "以", pinyin: "yǐ", meaningPt: "usar / por meio de", role: "pictográfico" }
    ]
  },
  "往": {
    char: "往", pinyin: "wǎng", hskLevel: 2,
    isolatedMeaningPt: "ir em direção a / passado",
    formationExplanationPt: "Composto fono-semântico: radical 彳 (passo/caminho) à esquerda + 主 (zhǔ, fonético) à direita → caminhar em direção a.",
    components: [
      { symbol: "彳", pinyin: "chì", meaningPt: "passo / caminhar", role: "semântico" },
      { symbol: "主", pinyin: "zhǔ", meaningPt: "principal (fonético)", role: "fonético" }
    ]
  },
  "挡": {
    char: "挡", pinyin: "dǎng", hskLevel: 2,
    isolatedMeaningPt: "bloquear / barrar / segurar",
    formationExplanationPt: "Composto fono-semântico: radical 扌 (mão) à esquerda + 当 (dāng, fonético) à direita → barrar ou bloquear com a mão/objeto.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão / ação manual", role: "semântico" },
      { symbol: "当", pinyin: "dāng", meaningPt: "encarar (fonético)", role: "fonético" }
    ]
  },
  "系": {
    char: "系", pinyin: "xì", hskLevel: 1,
    isolatedMeaningPt: "relação / sistema / amarrar",
    formationExplanationPt: "Composto de 丿 sobre 糸 (fio de seda) → fios ligados entre si; usado em 没关系 (não faz mal).",
    components: [
      { symbol: "丿", pinyin: "", meaningPt: "ligação superior", role: "estrutural" },
      { symbol: "糸", pinyin: "mì", meaningPt: "fio de seda", role: "semântico" }
    ]
  },
  "定": {
    char: "定", pinyin: "dìng", hskLevel: 2,
    isolatedMeaningPt: "decidir / fixar / certamente",
    formationExplanationPt: "Composto ideográfico: 宀 (teto/casa) sobre 正 (correto/reto) → estabelecer-se firmemente em casa; daí 'certo / fixo'.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / casa", role: "semântico" },
      { symbol: "正", pinyin: "zhèng", meaningPt: "correto / reto", role: "semântico" }
    ]
  },
  "掉": {
    char: "掉", pinyin: "diào", hskLevel: 2,
    isolatedMeaningPt: "cair / deixar cair",
    formationExplanationPt: "Composto fono-semântico: radical 扌 (mão) à esquerda + 卓 (zhuō, fonético) à direita → soltar da mão, cair.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "卓", pinyin: "zhuō", meaningPt: "alto (fonético)", role: "fonético" }
    ]
  },
  "如": {
    char: "如", pinyin: "rú", hskLevel: 2,
    isolatedMeaningPt: "se / como (em 如果)",
    formationExplanationPt: "Composto de 女 (mulher) + 口 (boca) → originalmente seguir palavras/estar de acordo; hoje 'como' ou 'se' em 如果.",
    components: [
      { symbol: "女", pinyin: "nǚ", meaningPt: "mulher", role: "semântico" },
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / palavra", role: "semântico" }
    ]
  },
  "被": {
    char: "被", pinyin: "bèi", hskLevel: 2,
    isolatedMeaningPt: "por (voz passiva) / cobertor",
    formationExplanationPt: "Composto fono-semântico: radical 衤 (roupa/tecido) à esquerda + 皮 (pí, pele / fonético) à direita → originalmente cobertor; hoje marcador de voz passiva.",
    components: [
      { symbol: "衤", pinyin: "yī", meaningPt: "roupa / tecido", role: "semântico" },
      { symbol: "皮", pinyin: "pí", meaningPt: "pele / cobertura", role: "fonético" }
    ]
  },
  "另": {
    char: "另", pinyin: "lìng", hskLevel: 2,
    isolatedMeaningPt: "outro / à parte",
    formationExplanationPt: "Composto de 口 + 力 → separado ou distinto do primeiro ('outro').",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "unidade", role: "estrutural" },
      { symbol: "力", pinyin: "lì", meaningPt: "força / base", role: "estrutural" }
    ]
  },
  "准": {
    char: "准", pinyin: "zhǔn", hskLevel: 2,
    isolatedMeaningPt: "permitir / preciso / preparar (em 准备)",
    formationExplanationPt: "Composto fono-semântico: radical 冫 (gelo/água) à esquerda + 隹 (zhuī, fonético) à direita → nivelado como a água, exato; em 准备 significa 'preparar'.",
    components: [
      { symbol: "冫", pinyin: "bīng", meaningPt: "gelo / água", role: "semântico" },
      { symbol: "隹", pinyin: "zhuī", meaningPt: "pássaro (fonético)", role: "fonético" }
    ]
  },
  "备": {
    char: "备", pinyin: "bèi", hskLevel: 2,
    isolatedMeaningPt: "preparar / equipar",
    formationExplanationPt: "Forma simplificada de 備: 夂 (mover) sobre 田 (campo) → preparar e organizar recursos.",
    components: [
      { symbol: "夂", pinyin: "", meaningPt: "ação", role: "estrutural" },
      { symbol: "田", pinyin: "tián", meaningPt: "campo / provisão", role: "semântico" }
    ]
  },
  "近": {
    char: "近", pinyin: "jìn", hskLevel: 2,
    isolatedMeaningPt: "perto / próximo",
    formationExplanationPt: "Composto fono-semântico: radical 辶 (caminhar/distância) + 斤 (jīn, fonético) → curta distância, perto.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminho / movimento", role: "semântico" },
      { symbol: "斤", pinyin: "jīn", meaningPt: "machado (fonético)", role: "fonético" }
    ]
  },
  "咔": {
    char: "咔", pinyin: "kā", hskLevel: 2,
    isolatedMeaningPt: "onomatopeia de clique (em 咔哒)",
    formationExplanationPt: "Composto fono-semântico: radical 口 (boca/som) à esquerda + 卡 (kǎ, fonético) à direita → representa som seco de metal/fechadura.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / som", role: "semântico" },
      { symbol: "卡", pinyin: "kǎ", meaningPt: "prender (fonético)", role: "fonético" }
    ]
  },
  "哒": {
    char: "哒", pinyin: "dā", hskLevel: 2,
    isolatedMeaningPt: "onomatopeia de estalo (em 咔哒)",
    formationExplanationPt: "Composto fono-semântico: radical 口 (boca/som) à esquerda + 达 (dá, fonético) à direita → segundo som do clique da fechadura.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / som", role: "semântico" },
      { symbol: "达", pinyin: "dá", meaningPt: "alcançar (fonético)", role: "fonético" }
    ]
  },
  "难": {
    char: "难", pinyin: "nán", hskLevel: 1,
    isolatedMeaningPt: "difícil",
    formationExplanationPt: "Composto de 又 (mão) + 隹 (pássaro) → originalmente pássaro difícil de capturar; hoje 'difícil'.",
    components: [
      { symbol: "又", pinyin: "yòu", meaningPt: "mão", role: "semântico" },
      { symbol: "隹", pinyin: "zhuī", meaningPt: "pássaro", role: "semântico" }
    ]
  },
  "已": {
    char: "已", pinyin: "yǐ", hskLevel: 2,
    isolatedMeaningPt: "já (em 已经)",
    formationExplanationPt: "Caractere simples antigo indicando algo concluído ou interrompido; forma 已经 ('já').",
    components: [
      { symbol: "已", pinyin: "yǐ", meaningPt: "concluído / já", role: "pictográfico" }
    ]
  },
  "经": {
    char: "经", pinyin: "jīng", hskLevel: 2,
    isolatedMeaningPt: "passar por / já (em 已经)",
    formationExplanationPt: "Composto fono-semântico: radical 纟 (fio/tecelagem) à esquerda + 巠 (jīng, tear/fonético) à direita → fios longitudinais, passar pelo tempo.",
    components: [
      { symbol: "纟", pinyin: "sī", meaningPt: "fio / seda", role: "semântico" },
      { symbol: "圣/巠", pinyin: "jīng", meaningPt: "tear (fonético)", role: "fonético" }
    ]
  },
  "题": {
    char: "题", pinyin: "tí", hskLevel: 1,
    isolatedMeaningPt: "tema / questão (em 问题)",
    formationExplanationPt: "Composto fono-semântico: 是 (shì, fonético) + 页 (cabeça/página) → originalmente testa; hoje título ou questão.",
    components: [
      { symbol: "是", pinyin: "shì", meaningPt: "ser (fonético)", role: "fonético" },
      { symbol: "页", pinyin: "yè", meaningPt: "cabeça / página", role: "semântico" }
    ]
  },
  "最": {
    char: "最", pinyin: "zuì", hskLevel: 2,
    isolatedMeaningPt: "o mais (superlativo)",
    formationExplanationPt: "Composto de 曰/日 (cobertura) sobre 取 (pegar/reunir) → reunir ao máximo, indicando o grau superlativo.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "cobertura", role: "estrutural" },
      { symbol: "取", pinyin: "qǔ", meaningPt: "pegar / reunir", role: "semântico" }
    ]
  },
  "船": {
    char: "船",
    pinyin: "chuán",
    hskLevel: 1,
    isolatedMeaningPt: "barco / navio",
    formationExplanationPt: "Composto fono-semântico: radical 舟 (barco/canoa) à esquerda + 铅 abreviado (㕣, indicando som e movimento pela água) à direita.",
    components: [
      { symbol: "舟", pinyin: "zhōu", meaningPt: "barco / embarcação", role: "semântico" },
      { symbol: "㕣", pinyin: "yǎn", meaningPt: "componente fonético", role: "fonético" }
    ],
    commonExamples: [{ word: "大船", pinyin: "dàchuán", meaningPt: "navio grande" }]
  },
  "恐": {
    char: "恐",
    pinyin: "kǒng",
    hskLevel: 3,
    isolatedMeaningPt: "medo / temer / assustador",
    formationExplanationPt: "Composto fono-semântico: radical 心 (coração/emoção) na base + 巩 (gǒng, componente fonético) no topo → medo no coração.",
    components: [
      { symbol: "巩", pinyin: "gǒng", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "心", pinyin: "xīn", meaningPt: "coração / sentimento", role: "semântico" }
    ],
    commonExamples: [{ word: "恐龙", pinyin: "kǒnglóng", meaningPt: "dinossauro" }]
  },
  "龙": {
    char: "龙",
    pinyin: "lóng",
    hskLevel: 3,
    isolatedMeaningPt: "dragão",
    formationExplanationPt: "Pictograma estilizado (simplificado de 龍) representando a figura sinuosa de um dragão mitológico chinês.",
    components: [
      { symbol: "龙", pinyin: "lóng", meaningPt: "dragão", role: "pictográfico" }
    ],
    commonExamples: [{ word: "恐龙", pinyin: "kǒnglóng", meaningPt: "dinossauro" }]
  },
  "虽": {
    char: "虽",
    pinyin: "suī",
    hskLevel: 2,
    isolatedMeaningPt: "embora / apesar de",
    formationExplanationPt: "Simplificado de 雖: traz 口 (boca/fala) no topo + 虫 (inseto/criatura) na base, usado hoje como conjunção concessiva.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / fala", role: "estrutural" },
      { symbol: "虫", pinyin: "chóng", meaningPt: "inseto / criatura", role: "estrutural" }
    ],
    commonExamples: [{ word: "虽然", pinyin: "suīrán", meaningPt: "embora" }]
  },
  "因": {
    char: "因",
    pinyin: "yīn",
    hskLevel: 2,
    isolatedMeaningPt: "causa / motivo / por causa de",
    formationExplanationPt: "Originalmente representava uma pessoa (大) deitada sobre uma esteira/almofada (囗), passando por extensão ao sentido de 'base' e 'causa'.",
    components: [
      { symbol: "囗", pinyin: "wéi", meaningPt: "esteira / contorno", role: "pictográfico" },
      { symbol: "大", pinyin: "dà", meaningPt: "pessoa", role: "pictográfico" }
    ],
    commonExamples: [{ word: "因为", pinyin: "yīnwèi", meaningPt: "porque" }]
  },
  "所": {
    char: "所",
    pinyin: "suǒ",
    hskLevel: 2,
    isolatedMeaningPt: "lugar / partícula nominalizadora",
    formationExplanationPt: "Composto de 户 (porta) à esquerda + 斤 (machado) à direita: originalmente o som de cortar madeira diante de uma morada, depois 'lugar'.",
    components: [
      { symbol: "户", pinyin: "hù", meaningPt: "porta / morada", role: "semântico" },
      { symbol: "斤", pinyin: "jīn", meaningPt: "machado", role: "semântico" }
    ],
    commonExamples: [{ word: "所以", pinyin: "suǒyǐ", meaningPt: "por isso" }]
  },
  "正": {
    char: "正",
    pinyin: "zhèng",
    hskLevel: 2,
    isolatedMeaningPt: "correto / reto / exatamente agora",
    formationExplanationPt: "Originalmente uma linha (一) sobre um pé (止) marchando em direção a um alvo, significando 'reto', 'certo' e 'bem na hora'.",
    components: [
      { symbol: "一", pinyin: "yī", meaningPt: "linha / alvo", role: "estrutural" },
      { symbol: "止", pinyin: "zhǐ", meaningPt: "pé / parar", role: "semântico" }
    ],
    commonExamples: [{ word: "正在", pinyin: "zhèngzài", meaningPt: "estar fazendo agora" }]
  },
  "它": {
    char: "它",
    pinyin: "tā",
    hskLevel: 2,
    isolatedMeaningPt: "ele / ela (para animais e objetos)",
    formationExplanationPt: "Originalmente pictograma de uma cobra escondida sob um teto (宀); hoje é o pronome neutro de 3ª pessoa para animais e coisas.",
    components: [
      { symbol: "宀", pinyin: "mián", meaningPt: "teto / abrigo", role: "estrutural" },
      { symbol: "匕", pinyin: "bǐ", meaningPt: "forma curva (cobra)", role: "pictográfico" }
    ]
  },
  "身": {
    char: "身",
    pinyin: "shēn",
    hskLevel: 1,
    isolatedMeaningPt: "corpo / tronco",
    formationExplanationPt: "Pictograma de um corpo humano de perfil com o tronco destacado.",
    components: [
      { symbol: "身", pinyin: "shēn", meaningPt: "corpo humano", role: "pictográfico" }
    ],
    commonExamples: [{ word: "身体", pinyin: "shēntǐ", meaningPt: "corpo / saúde" }]
  },
  "体": {
    char: "体",
    pinyin: "tǐ",
    hskLevel: 1,
    isolatedMeaningPt: "corpo / forma / sistema",
    formationExplanationPt: "Composto de 亻 (pessoa) à esquerda + 本 (raiz/base) à direita → a estrutura fundamental de uma pessoa, seu corpo.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "本", pinyin: "běn", meaningPt: "raiz / base", role: "semântico" }
    ],
    commonExamples: [{ word: "身体", pinyin: "shēntǐ", meaningPt: "corpo" }]
  },
  "吃": {
    char: "吃",
    pinyin: "chī",
    hskLevel: 1,
    isolatedMeaningPt: "comer / devorar",
    formationExplanationPt: "Composto fono-semântico: radical 口 (boca) à esquerda + 乞 (qǐ, fonético) à direita → levar alimento à boca, comer.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" },
      { symbol: "乞", pinyin: "qǐ", meaningPt: "componente fonético", role: "fonético" }
    ],
    commonExamples: [{ word: "吃东西", pinyin: "chī dōngxi", meaningPt: "comer algo" }]
  },
  "重": {
    char: "重",
    pinyin: "zhòng",
    hskLevel: 2,
    isolatedMeaningPt: "pesado / grave / importante",
    formationExplanationPt: "Composto tradicionalmente interpretado como uma pessoa carregando uma bolsa pesada sobre a terra (土).",
    components: [
      { symbol: "千", pinyin: "qiān", meaningPt: "pessoa / carga", role: "estrutural" },
      { symbol: "里", pinyin: "lǐ", meaningPt: "terra / peso", role: "semântico" }
    ]
  },
  "嘴": {
    char: "嘴",
    pinyin: "zuǐ",
    hskLevel: 2,
    isolatedMeaningPt: "boca / focinho",
    formationExplanationPt: "Composto fono-semântico: radical 口 (boca) à esquerda + 觜 (zī, bico/chifre, fonético) à direita.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca", role: "semântico" },
      { symbol: "觜", pinyin: "zī", meaningPt: "bico / componente fonético", role: "fonético" }
    ]
  },
  "跟": {
    char: "跟",
    pinyin: "gēn",
    hskLevel: 1,
    isolatedMeaningPt: "com / seguir / calcanhar",
    formationExplanationPt: "Composto fono-semântico: radical ⻊ (足, pé) à esquerda + 艮 (gěn, fonético) à direita → calcanhar; por extensão, 'seguir' e a preposição 'com'.",
    components: [
      { symbol: "⻊", pinyin: "zú", meaningPt: "pé", role: "semântico" },
      { symbol: "艮", pinyin: "gěn", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "按": {
    char: "按",
    pinyin: "àn",
    hskLevel: 2,
    isolatedMeaningPt: "apertar / pressionar / conforme",
    formationExplanationPt: "Composto fono-semântico: radical 扌 (手, mão) à esquerda + 安 (ān, fonético) à direita → pressionar com a mão.",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "安", pinyin: "ān", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  // Caracteres adicionados para "A Xícara do Pai" (爸爸的杯子)
  "凡": {
    char: "凡",
    pinyin: "fán",
    hskLevel: 2,
    isolatedMeaningPt: "comum / ordinário / todo",
    formationExplanationPt: "Originalmente pictograma de uma bandeja ou vela de barco; passou a designar o que é comum, terreno ou cotidiano.",
    components: [
      { symbol: "几", pinyin: "jī", meaningPt: "estrutura externa / mesa baixa", role: "pictográfico" },
      { symbol: "丶", pinyin: "zhǔ", meaningPt: "marca distintiva", role: "estrutural" }
    ]
  },
  "中": {
    char: "中",
    pinyin: "zhōng",
    hskLevel: 1,
    isolatedMeaningPt: "meio / centro / dentro",
    formationExplanationPt: "Ideograma indicativo: um traço vertical (丨) atravessando exatamente o meio de um retângulo (口) → o centro exato.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "área delimitada", role: "estrutural" },
      { symbol: "丨", pinyin: "gǔn", meaningPt: "eixo vertical central", role: "semântico" }
    ]
  },
  "国": {
    char: "国",
    pinyin: "guó",
    hskLevel: 1,
    isolatedMeaningPt: "país / nação / reino",
    formationExplanationPt: "Ideograma: cercado de fronteiras (囗) protegendo o jade precioso/tesouro do reino (玉) no interior.",
    components: [
      { symbol: "囗", pinyin: "wéi", meaningPt: "fronteira / muro", role: "semântico" },
      { symbol: "玉", pinyin: "yù", meaningPt: "jade / tesouro nacional", role: "semântico" }
    ]
  },
  "爸": {
    char: "爸",
    pinyin: "bà",
    hskLevel: 1,
    isolatedMeaningPt: "pai / papai",
    formationExplanationPt: "Composto fono-semântico: radical 父 (fù, pai) no topo + 巴 (bā, fonético) embaixo → papai.",
    components: [
      { symbol: "父", pinyin: "fù", meaningPt: "pai (mão segurando cajado)", role: "semântico" },
      { symbol: "巴", pinyin: "bā", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "星": {
    char: "星",
    pinyin: "xīng",
    hskLevel: 1,
    isolatedMeaningPt: "estrela / astro",
    formationExplanationPt: "Composto fono-semântico: 日 (sol/astro luminoso) no topo + 生 (shēng, fonético) embaixo → astro que brilha no céu.",
    components: [
      { symbol: "日", pinyin: "rì", meaningPt: "sol / luz celeste", role: "semântico" },
      { symbol: "生", pinyin: "shēng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "期": {
    char: "期",
    pinyin: "qī",
    hskLevel: 1,
    isolatedMeaningPt: "período / prazo / ciclo",
    formationExplanationPt: "Composto fono-semântico: 其 (qí, fonético) à esquerda + 月 (lua/ciclo mensal) à direita → ciclo de tempo medido pela lua.",
    components: [
      { symbol: "其", pinyin: "qí", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "月", pinyin: "yuè", meaningPt: "lua / tempo", role: "semântico" }
    ]
  },
  "午": {
    char: "午",
    pinyin: "wǔ",
    hskLevel: 1,
    isolatedMeaningPt: "meio-dia",
    formationExplanationPt: "Originalmente pictograma de um pilão, emprestado para o sétimo ramo terrestre correspondente ao horário do meio-dia.",
    components: [
      { symbol: "午", pinyin: "wǔ", meaningPt: "ramo terrestre do meio-dia", role: "pictográfico" }
    ]
  },
  "响": {
    char: "响",
    pinyin: "xiǎng",
    hskLevel: 2,
    isolatedMeaningPt: "soar / tocar (telefone) / alto",
    formationExplanationPt: "Composto fono-semântico: radical 口 (boca/som) à esquerda + 向 (xiàng, fonético) à direita → emitir som audível.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / som", role: "semântico" },
      { symbol: "向", pinyin: "xiàng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "喂": {
    char: "喂",
    pinyin: "wèi",
    hskLevel: 1,
    isolatedMeaningPt: "alô (ao telefone) / ei / alimentar",
    formationExplanationPt: "Composto fono-semântico: radical 口 (boca/chamado) à esquerda + 畏 (wèi, fonético) à direita → interjeição usada ao atender o telefone.",
    components: [
      { symbol: "口", pinyin: "kǒu", meaningPt: "boca / voz", role: "semântico" },
      { symbol: "畏", pinyin: "wèi", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "件": {
    char: "件",
    pinyin: "jiàn",
    hskLevel: 1,
    isolatedMeaningPt: "peça / item / assunto (classificador)",
    formationExplanationPt: "Ideograma: 亻 (pessoa) + 牛 (boi) → originalmente dividir ou separar porções; hoje classificador para roupas, objetos e assuntos.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "牛", pinyin: "niú", meaningPt: "boi / unidade", role: "semântico" }
    ]
  },
  "带": {
    char: "带",
    pinyin: "dài",
    hskLevel: 2,
    isolatedMeaningPt: "levar consigo / faixa / cinto",
    formationExplanationPt: "Pictograma estilizado de um cinto com pingentes sobre um pano (巾) → cinto; por extensão, carregar algo consigo.",
    components: [
      { symbol: "廿/冖", pinyin: "", meaningPt: "ornamentos do cinto", role: "pictográfico" },
      { symbol: "巾", pinyin: "jīn", meaningPt: "pano / faixa", role: "semântico" }
    ]
  },
  "商": {
    char: "商",
    pinyin: "shāng",
    hskLevel: 1,
    isolatedMeaningPt: "comércio / negociar / discutir",
    formationExplanationPt: "Tradicionalmente ligado à dinastia Shang e aos seus mercadores itinerantes; combina som e a ideia de avaliar/negociar.",
    components: [
      { symbol: "立", pinyin: "lì", meaningPt: "parte superior estrutural", role: "estrutural" },
      { symbol: "冋+八+口", pinyin: "", meaningPt: "fala e troca comercial", role: "semântico" }
    ]
  },
  "漂": {
    char: "漂",
    pinyin: "piào",
    hskLevel: 1,
    isolatedMeaningPt: "bonito (em 漂亮) / flutuar (piāo)",
    formationExplanationPt: "Composto fono-semântico: radical 氵 (água) à esquerda + 票 (piào, fonético) à direita → originalmente flutuar/lavar na água; em 漂亮 significa limpo e vistoso.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água", role: "semântico" },
      { symbol: "票", pinyin: "piào", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "鲜": {
    char: "鲜",
    pinyin: "xiān",
    hskLevel: 2,
    isolatedMeaningPt: "fresco / saboroso",
    formationExplanationPt: "Ideograma clássico: 鱼 (peixe) + 羊 (cordeiro) → os dois alimentos mais saborosos e frescos na culinária chinesa tradicional.",
    components: [
      { symbol: "鱼", pinyin: "yú", meaningPt: "peixe", role: "semântico" },
      { symbol: "羊", pinyin: "yáng", meaningPt: "carneiro / ovelha", role: "semântico" }
    ]
  },
  "非": {
    char: "非",
    pinyin: "fēi",
    hskLevel: 2,
    isolatedMeaningPt: "não / fora do comum (em 非常)",
    formationExplanationPt: "Pictograma de duas asas voltadas em direções opostas → oposição, negação; em 非常 significa 'fora do comum' (extremamente).",
    components: [
      { symbol: "非", pinyin: "fēi", meaningPt: "asas opostas / negação", role: "pictográfico" }
    ]
  },
  "贵": {
    char: "贵",
    pinyin: "guì",
    hskLevel: 2,
    isolatedMeaningPt: "caro / nobre / valioso",
    formationExplanationPt: "Contém 贝 (concha usada como moeda na China antiga) na base + parte superior fonética → algo de alto valor monetário ou nobreza.",
    components: [
      { symbol: "中+一", pinyin: "", meaningPt: "componente superior (fonético)", role: "fonético" },
      { symbol: "贝", pinyin: "bèi", meaningPt: "concha / dinheiro", role: "semântico" }
    ]
  },
  "迎": {
    char: "迎",
    pinyin: "yíng",
    hskLevel: 2,
    isolatedMeaningPt: "receber / acolher / ir ao encontro",
    formationExplanationPt: "Composto fono-semântico: radical 辶 (caminhar) + 卬 (áng, fonético) → caminhar ao encontro de alguém para recebê-lo.",
    components: [
      { symbol: "辶", pinyin: "chuò", meaningPt: "caminhar / movimento", role: "semântico" },
      { symbol: "卬", pinyin: "áng", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "菜": {
    char: "菜",
    pinyin: "cài",
    hskLevel: 1,
    isolatedMeaningPt: "verdura / legume / prato cozido",
    formationExplanationPt: "Composto fono-semântico: radical 艹 (planta/erva) no topo + 采 (cǎi, colher — fonético e semântico) embaixo → vegetais colhidos para comer.",
    components: [
      { symbol: "艹", pinyin: "cǎo", meaningPt: "planta / vegetal", role: "semântico" },
      { symbol: "采", pinyin: "cǎi", meaningPt: "colher (fonético)", role: "fonético" }
    ]
  },
  "满": {
    char: "满",
    pinyin: "mǎn",
    hskLevel: 2,
    isolatedMeaningPt: "cheio / repleto / satisfeito",
    formationExplanationPt: "Composto fono-semântico: radical 氵 (água) à esquerda + 满/㒼 (mǎn, fonético) à direita → líquido que preenche um recipiente até a borda.",
    components: [
      { symbol: "氵", pinyin: "shuǐ", meaningPt: "água", role: "semântico" },
      { symbol: "艹+两", pinyin: "mǎn", meaningPt: "componente fonético/estrutural", role: "fonético" }
    ]
  },
  "低": {
    char: "低",
    pinyin: "dī",
    hskLevel: 2,
    isolatedMeaningPt: "baixo / abaixar",
    formationExplanationPt: "Composto fono-semântico: radical 亻 (pessoa) à esquerda + 氐 (dī, base/fundo — fonético) à direita → pessoa curvada ou nível baixo.",
    components: [
      { symbol: "亻", pinyin: "rén", meaningPt: "pessoa", role: "semântico" },
      { symbol: "氐", pinyin: "dī", meaningPt: "base (fonético)", role: "fonético" }
    ]
  },
  "语": {
    char: "语",
    pinyin: "yǔ",
    hskLevel: 1,
    isolatedMeaningPt: "língua / idioma / fala",
    formationExplanationPt: "Composto fono-semântico: radical 讠 (言, palavra/fala) à esquerda + 吾 (wú, fonético) à direita → linguagem falada.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "palavra / fala", role: "semântico" },
      { symbol: "吾", pinyin: "wú", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "学": {
    char: "学",
    pinyin: "xué",
    hskLevel: 1,
    isolatedMeaningPt: "aprender / estudar / ciência",
    formationExplanationPt: "Ideograma: uma criança (子) sob um teto (冖) com marcas no topo representando mãos/conhecimento transmitido → aprender na escola.",
    components: [
      { symbol: "⺌", pinyin: "", meaningPt: "transmissão do saber", role: "pictográfico" },
      { symbol: "冖", pinyin: "mì", meaningPt: "teto / sala", role: "semântico" },
      { symbol: "子", pinyin: "zǐ", meaningPt: "criança / aprendiz", role: "semântico" }
    ]
  },
  "校": {
    char: "校",
    pinyin: "xiào",
    hskLevel: 1,
    isolatedMeaningPt: "escola / instituição de ensino",
    formationExplanationPt: "Composto fono-semântico: radical 木 (madeira/construção) à esquerda + 交 (jiāo, cruzar/trocar — fonético) à direita → lugar de estudo.",
    components: [
      { symbol: "木", pinyin: "mù", meaningPt: "madeira / edifício", role: "semântico" },
      { symbol: "交", pinyin: "jiāo", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "琪": {
    char: "琪",
    pinyin: "qí",
    hskLevel: 1,
    isolatedMeaningPt: "jade fino / pedra preciosa (em nomes)",
    formationExplanationPt: "Composto fono-semântico: radical 王 (玉, jade) à esquerda + 其 (qí, fonético) à direita → tipo de jade precioso, muito usado em nomes próprios.",
    components: [
      { symbol: "王 (玉)", pinyin: "yù", meaningPt: "jade", role: "semântico" },
      { symbol: "其", pinyin: "qí", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "行": {
    char: "行",
    pinyin: "xíng",
    hskLevel: 2,
    isolatedMeaningPt: "estar bem / servir / caminhar",
    formationExplanationPt: "Pictograma de um cruzamento de ruas → caminhar, circular; por extensão, 'funcionar' ou 'está bom assim' (就行).",
    components: [
      { symbol: "行", pinyin: "xíng", meaningPt: "cruzamento de caminhos", role: "pictográfico" }
    ]
  },
  "教": {
    char: "教",
    pinyin: "jiāo",
    hskLevel: 2,
    isolatedMeaningPt: "ensinar / instruir",
    formationExplanationPt: "Ideograma: 孝 (aprendiz/filial) à esquerda + 攵 (mão segurando vara de instrução) à direita → guiar e ensinar alunos.",
    components: [
      { symbol: "孝", pinyin: "xiào", meaningPt: "aluno / respeito filial", role: "semântico" },
      { symbol: "攵", pinyin: "pū", meaningPt: "mão guiando", role: "semântico" }
    ]
  },
  "课": {
    char: "课",
    pinyin: "kè",
    hskLevel: 2,
    isolatedMeaningPt: "aula / lição / curso",
    formationExplanationPt: "Composto fono-semântico: radical 讠 (palavra/fala) à esquerda + 果 (guǒ, fruto/resultado — fonético) à direita → instrução oral, aula.",
    components: [
      { symbol: "讠", pinyin: "yán", meaningPt: "fala / ensino", role: "semântico" },
      { symbol: "果", pinyin: "guǒ", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "陪": {
    char: "陪",
    pinyin: "péi",
    hskLevel: 2,
    isolatedMeaningPt: "acompanhar / fazer companhia",
    formationExplanationPt: "Composto fono-semântico: radical 阝 (阜, colina/apoio) à esquerda + 咅 (pǒu, fonético) à direita → ficar ao lado dando apoio e companhia.",
    components: [
      { symbol: "阝", pinyin: "fù", meaningPt: "encosta / apoio", role: "semântico" },
      { symbol: "咅", pinyin: "pǒu", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "摇": {
    char: "摇",
    pinyin: "yáo",
    hskLevel: 2,
    isolatedMeaningPt: "balançar / sacudir / abanar",
    formationExplanationPt: "Composto fono-semântico: radical 扌 (mão) à esquerda + 䍃 (yáo, fonético) à direita → mover de um lado para o outro (摇头 = balançar a cabeça).",
    components: [
      { symbol: "扌", pinyin: "shǒu", meaningPt: "mão", role: "semântico" },
      { symbol: "䍃", pinyin: "yáo", meaningPt: "componente fonético", role: "fonético" }
    ]
  },
  "影": {
    char: "影",
    pinyin: "yǐng",
    hskLevel: 1,
    isolatedMeaningPt: "sombra / imagem / filme",
    formationExplanationPt: "Composto fono-semântico: 景 (jǐng, luz/cena — fonético) à esquerda + 彡 (raios/traços de luz) à direita → projeção de luz e sombra (电影 = filme).",
    components: [
      { symbol: "景", pinyin: "jǐng", meaningPt: "cena / luz (fonético)", role: "fonético" },
      { symbol: "彡", pinyin: "shān", meaningPt: "raios / linhas de sombra", role: "semântico" }
    ]
  },
  "叔": {
    char: "叔",
    pinyin: "shū",
    hskLevel: 2,
    isolatedMeaningPt: "tio (irmão mais novo do pai)",
    formationExplanationPt: "Originalmente mostrava uma mão (又) colhendo grãos; emprestado para designar o tio paterno mais jovem (叔叔).",
    components: [
      { symbol: "尗", pinyin: "shū", meaningPt: "componente fonético", role: "fonético" },
      { symbol: "又", pinyin: "yòu", meaningPt: "mão", role: "estrutural" }
    ]
  },
  "终": {
    char: "终",
    pinyin: "zhōng",
    hskLevel: 2,
    isolatedMeaningPt: "fim / finalmente",
    formationExplanationPt: "Composto fono-semântico: radical 纟 (fio de seda) à esquerda + 冬 (dōng, inverno/fim do ano — fonético) à direita → a ponta final de um fio (终于 = finalmente).",
    components: [
      { symbol: "纟", pinyin: "sī", meaningPt: "fio de seda", role: "semântico" },
      { symbol: "冬", pinyin: "dōng", meaningPt: "inverno / fim (fonético)", role: "fonético" }
    ]
  },
  "于": {
    char: "于",
    pinyin: "yú",
    hskLevel: 2,
    isolatedMeaningPt: "em / para / em relação a (em 终于)",
    formationExplanationPt: "Preposição clássica muito usada em compostos modernos como 终于 (finalmente) e 关于 (sobre).",
    components: [
      { symbol: "于", pinyin: "yú", meaningPt: "partícula/preposição", role: "estrutural" }
    ]
  },
  "场": {
    char: "场",
    pinyin: "chǎng",
    hskLevel: 2,
    isolatedMeaningPt: "campo / pátio / local aberto",
    formationExplanationPt: "Composto fono-semântico: radical 土 (terra/chão) à esquerda + 𠃓 (yáng, fonético) à direita → terreno amplo e plano (机场 = aeroporto).",
    components: [
      { symbol: "土", pinyin: "tǔ", meaningPt: "terra / terreno", role: "semântico" },
      { symbol: "𠃓", pinyin: "yáng", meaningPt: "componente fonético", role: "fonético" }
    ]
  }
};

/**
 * Helper to look up or synthesize a CharacterEtymology so every single character clicked in the app has full details
 */
export function getCharacterEtymology(char: string, fallbackPinyin = "", fallbackHsk: HskLevel = 1, fallbackMeaning = ""): CharacterEtymology {
  if (CHARACTER_DICTIONARY[char]) {
    return CHARACTER_DICTIONARY[char];
  }
  return {
    char,
    pinyin: fallbackPinyin,
    hskLevel: fallbackHsk,
    isolatedMeaningPt: fallbackMeaning || "Caractere integrante do vocabulário da história",
    formationExplanationPt: `Caractere "${char}" (${fallbackPinyin}) pertencente ao vocabulário HSK ${fallbackHsk}, utilizado na formação de palavras compostas deste capítulo.`,
    components: [
      {
        symbol: char,
        pinyin: fallbackPinyin,
        meaningPt: fallbackMeaning || "Unidade semântica base",
        role: "semântico"
      }
    ]
  };
}

