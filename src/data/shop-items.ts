import type { ShopItem, ShopSlot } from "../types/rewards.ts";

export const SHOP_SLOTS: { id: ShopSlot; labelPt: string; descriptionPt: string }[] = [
  { id: "frame", labelPt: "Molduras", descriptionPt: "Bordas decorativas para seu avatar-hanzi" },
  { id: "title", labelPt: "Títulos", descriptionPt: "Títulos acadêmicos exibidos no seu cartão" },
  { id: "nameColor", labelPt: "Cores do Nome", descriptionPt: "Tonalidade de tinta para seu nome de exibição" },
  { id: "background", labelPt: "Fundos", descriptionPt: "Texturas inspiradas em estúdios clássicos chineses" },
  { id: "seal", labelPt: "Selos (印章)", descriptionPt: "Carimbo tradicional com seu hanzi gravado" },
  { id: "readerTheme", labelPt: "Temas do Leitor", descriptionPt: "Papéis de alto contraste AAA para a leitura" },
];

export const SHOP_ITEMS: ShopItem[] = [
  // ========================
  // Molduras (frame)
  // ========================
  {
    id: "frame_bamboo",
    slot: "frame",
    namePt: "Moldura de Bambu",
    nameZh: "竹框",
    descriptionPt: "Aro leve em verde-bambu sereno ao redor do seu hanzi.",
    rarity: "common",
    price: 150,
    style: {
      ringClass: "ring-2 ring-emerald-700/70 dark:ring-emerald-400/70 border-2 border-emerald-200 dark:border-emerald-800",
      accentColor: "#2F6F4E",
    },
  },
  {
    id: "frame_jade",
    slot: "frame",
    namePt: "Moldura de Jade Antigo",
    nameZh: "古玉框",
    descriptionPt: "Anel duplo esculpido em jade polido com brilho sutil.",
    rarity: "rare",
    price: 400,
    style: {
      ringClass: "ring-[3px] ring-jade border-2 border-jade-border shadow-[0_0_0_3px_rgba(74,107,60,0.16)]",
      accentColor: "#4A6B3C",
    },
  },
  {
    id: "frame_cinnabar",
    slot: "frame",
    namePt: "Moldura de Cinábrio",
    nameZh: "朱砂框",
    descriptionPt: "Contorno laqueado em vermelho cinábrio imperial.",
    rarity: "epic",
    price: 900,
    style: {
      ringClass: "ring-[3px] ring-cinnabar border-2 border-cinnabar-border shadow-[0_0_0_4px_rgba(198,66,44,0.16)]",
      accentColor: "#C6422C",
    },
  },
  {
    id: "frame_dragon",
    slot: "frame",
    namePt: "Moldura Dragão Dourado",
    nameZh: "金龙框",
    descriptionPt: "Círculo dourado imperial digno de grandes eruditos.",
    rarity: "legendary",
    price: 2000,
    style: {
      ringClass: "ring-[3px] ring-ginkgo border-2 border-amber-300 dark:border-amber-500 shadow-[0_0_16px_rgba(184,120,24,0.35)]",
      accentColor: "#B87818",
    },
  },
  {
    id: "frame_jade_crown",
    slot: "frame",
    namePt: "Coroa de Jade",
    nameZh: "玉冠框",
    descriptionPt: "Requer alcançar a Liga 玉 Jade (divisão 4).",
    rarity: "epic",
    price: 900,
    requires: { highestLeague: 4 },
    style: {
      ringClass: "ring-[3px] ring-jade border-2 border-emerald-300 dark:border-emerald-500 shadow-[0_0_14px_rgba(74,107,60,0.32)]",
      accentColor: "#4A6B3C",
    },
  },

  // ========================
  // Títulos (title)
  // ========================
  {
    id: "title_student",
    slot: "title",
    namePt: "学生 · Estudante",
    nameZh: "学生",
    descriptionPt: "Título inicial gratuito para todo aprendiz de Mandarim.",
    rarity: "free",
    price: 0,
    style: {
      badgeText: "学生 · Estudante",
      badgeClass: "bg-surface text-muted border-border",
    },
  },
  {
    id: "title_reader",
    slot: "title",
    namePt: "读者 · Leitor",
    nameZh: "读者",
    descriptionPt: "Para quem já fez da leitura diária um hábito.",
    rarity: "common",
    price: 150,
    style: {
      badgeText: "读者 · Leitor",
      badgeClass: "bg-jade-soft text-jade border-jade-border",
    },
  },
  {
    id: "title_scholar",
    slot: "title",
    namePt: "学者 · Estudioso",
    nameZh: "学者",
    descriptionPt: "Requer 30 dias de consistência (Chama Constante III).",
    rarity: "rare",
    price: 400,
    requiresBadge: { badgeId: "streak_days", tier: 3 },
    style: {
      badgeText: "学者 · Estudioso",
      badgeClass: "bg-jade text-canvas border-jade-deep",
    },
  },
  {
    id: "title_bookworm",
    slot: "title",
    namePt: "书虫 · Traça de Livro",
    nameZh: "书虫",
    descriptionPt: "Requer 10 capítulos concluídos (Desbravador II).",
    rarity: "epic",
    price: 900,
    requiresBadge: { badgeId: "chapters_read", tier: 2 },
    style: {
      badgeText: "书虫 · Traça de Livro",
      badgeClass: "bg-cinnabar-soft text-cinnabar border-cinnabar-border",
    },
  },
  {
    id: "title_master",
    slot: "title",
    namePt: "大师 · Mestre",
    nameZh: "大师",
    descriptionPt: "Título lendário reservado aos mestres das palavras.",
    rarity: "legendary",
    price: 2000,
    style: {
      badgeText: "大师 · Mestre",
      badgeClass: "bg-ginkgo-soft text-ginkgo border-ginkgo/50",
    },
  },
  {
    id: "title_wenhao",
    slot: "title",
    namePt: "文豪 · Mestre das Letras",
    nameZh: "文豪",
    descriptionPt: "Título supremo. Requer alcançar a Liga 文 Mestre das Letras (divisão 7).",
    rarity: "legendary",
    price: 2000,
    requires: { highestLeague: 7 },
    style: {
      badgeText: "文豪 · Mestre das Letras",
      badgeClass: "bg-ginkgo text-white border-ginkgo shadow-sm",
    },
  },

  // ========================
  // Cores do Nome (nameColor)
  // ========================
  {
    id: "color_ink",
    slot: "nameColor",
    namePt: "Tinta Nanquim",
    nameZh: "墨色",
    descriptionPt: "Preto-carvão profundo clássico da caligrafia.",
    rarity: "common",
    price: 150,
    style: {
      textClass: "text-ink font-bold",
    },
  },
  {
    id: "color_jade",
    slot: "nameColor",
    namePt: "Verde Jade",
    nameZh: "翡翠绿",
    descriptionPt: "Tom sereno de jade antigo no seu nome de exibição.",
    rarity: "common",
    price: 150,
    style: {
      textClass: "text-jade font-bold",
    },
  },
  {
    id: "color_ginkgo",
    slot: "nameColor",
    namePt: "Ouro Ginkgo",
    nameZh: "银杏金",
    descriptionPt: "Âmbar dourado inspirado nas folhas de ginkgo no outono.",
    rarity: "rare",
    price: 400,
    style: {
      textClass: "text-ginkgo font-bold",
    },
  },
  {
    id: "color_cinnabar",
    slot: "nameColor",
    namePt: "Vermelho Cinábrio",
    nameZh: "朱砂红",
    descriptionPt: "Pigmento mineral nobre dos selos e pergaminhos reais.",
    rarity: "epic",
    price: 900,
    style: {
      textClass: "text-cinnabar font-bold",
    },
  },

  // ========================
  // Fundos do Cartão (background)
  // ========================
  {
    id: "bg_rice_paper",
    slot: "background",
    namePt: "Papel de Arroz",
    nameZh: "宣纸",
    descriptionPt: "Fundo claro suave com textura sutil de papel Xuan.",
    rarity: "common",
    price: 150,
    style: {
      cardClass: "bg-gradient-to-br from-[#FBF9F2] via-[#F7F4EA] to-[#F1ECE0] dark:from-[#1B1A16] dark:via-[#161512] dark:to-[#12110E] border-amber-900/15 dark:border-amber-200/15",
    },
  },
  {
    id: "bg_mist_mountains",
    slot: "background",
    namePt: "Montanhas em Névoa",
    nameZh: "雾山",
    descriptionPt: "Gradiente de tinta aguada Shan-Shui em tons de jade e névoa.",
    rarity: "rare",
    price: 400,
    style: {
      cardClass: "bg-gradient-to-br from-[#EDF3EC] via-[#F5F8F4] to-[#E2ECE0] dark:from-[#121C14] dark:via-[#151D17] dark:to-[#0E1510] border-jade-border",
    },
  },
  {
    id: "bg_great_wall",
    slot: "background",
    namePt: "Grande Muralha",
    nameZh: "长城",
    descriptionPt: "Tons de pedra antiga e crepúsculo nas montanhas do norte.",
    rarity: "epic",
    price: 900,
    style: {
      cardClass: "bg-gradient-to-br from-[#F4EFEA] via-[#EFE6DC] to-[#E7D8C9] dark:from-[#211A15] dark:via-[#1A1511] dark:to-[#14100D] border-cinnabar-border/60",
    },
  },
  {
    id: "bg_lanterns",
    slot: "background",
    namePt: "Noite das Lanternas",
    nameZh: "灯笼夜",
    descriptionPt: "Brilho quente de lanternas douradas e cinábrio ao anoitecer.",
    rarity: "legendary",
    price: 2000,
    style: {
      cardClass: "bg-gradient-to-br from-[#FFF6EB] via-[#FCEBD6] to-[#F8DFC1] dark:from-[#261611] dark:via-[#1E120E] dark:to-[#170E0A] border-ginkgo/50",
    },
  },

  // ========================
  // Selos 印章 (seal)
  // ========================
  {
    id: "seal_square",
    slot: "seal",
    namePt: "Selo Quadrado Clássico",
    nameZh: "方印",
    descriptionPt: "Carimbo tradicional quadrado com seu hanzi gravado.",
    rarity: "common",
    price: 150,
    style: {
      shape: "square",
      sealClass: "rounded-[4px] border-2 border-cinnabar text-cinnabar bg-cinnabar-soft/70",
    },
  },
  {
    id: "seal_round",
    slot: "seal",
    namePt: "Selo Redondo Imperial",
    nameZh: "圆印",
    descriptionPt: "Selo circular em tinta vermelha sólida como nos manuscritos.",
    rarity: "rare",
    price: 400,
    style: {
      shape: "round",
      sealClass: "rounded-full border-2 border-cinnabar bg-cinnabar text-white shadow-sm",
    },
  },
  {
    id: "seal_oval",
    slot: "seal",
    namePt: "Selo Oval Antigo",
    nameZh: "椭圆印",
    descriptionPt: "Selo oval de colecionador com borda dupla esculpida.",
    rarity: "epic",
    price: 900,
    style: {
      shape: "oval",
      sealClass: "rounded-[45%] border-2 border-double border-cinnabar text-cinnabar bg-cinnabar-soft ring-1 ring-cinnabar/40",
    },
  },

  // ========================
  // Temas do Leitor (readerTheme) — contraste AAA verificado
  // ========================
  {
    id: "reader_rice",
    slot: "readerTheme",
    namePt: "Papel de Arroz",
    nameZh: "宣纸主题",
    descriptionPt: "Fundo suave de papel Xuan com contraste AAA (>14:1) para leitura longa.",
    rarity: "common",
    price: 150,
    style: {
      lightBg: "#FAF8F2",
      lightSurface: "#F2EFE4",
      lightInk: "#141612",
      lightMuted: "#474A42",
      lightBorder: "#DFDACB",
      darkBg: "#141411",
      darkSurface: "#1C1B17",
      darkInk: "#F3F2EC",
      darkMuted: "#B7B5AA",
      darkBorder: "#2E2D26",
    },
  },
  {
    id: "reader_silk",
    slot: "readerTheme",
    namePt: "Seda Imperial",
    nameZh: "御丝主题",
    descriptionPt: "Superfície celadon serena com nitidez máxima para caracteres densos.",
    rarity: "rare",
    price: 400,
    style: {
      lightBg: "#F4F8F5",
      lightSurface: "#EAF1EC",
      lightInk: "#101812",
      lightMuted: "#414D44",
      lightBorder: "#D3E0D6",
      darkBg: "#0F1612",
      darkSurface: "#16201A",
      darkInk: "#EEF5F0",
      darkMuted: "#ADBFB2",
      darkBorder: "#26362C",
    },
  },
  {
    id: "reader_bamboo",
    slot: "readerTheme",
    namePt: "Bambu Sereno",
    nameZh: "翠竹主题",
    descriptionPt: "Estúdio de bambu com contraste AAA confortável em qualquer hora do dia.",
    rarity: "epic",
    price: 900,
    style: {
      lightBg: "#F2F5EE",
      lightSurface: "#E7ECE1",
      lightInk: "#121910",
      lightMuted: "#424B3E",
      lightBorder: "#D0D9C7",
      darkBg: "#11160F",
      darkSurface: "#192016",
      darkInk: "#EFF4EB",
      darkMuted: "#B0BCA9",
      darkBorder: "#2B3527",
    },
  },
];

export const SHOP_ITEM_MAP = new Map(SHOP_ITEMS.map((item) => [item.id, item]));
