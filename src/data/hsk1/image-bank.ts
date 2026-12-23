import type { HskImageAsset } from "@/types/hsk-exam";

/**
 * Banco visual de ilustrações limpas para os simulados HSK 1 (3.0).
 * Cada imagem representa uma cena inequívoca do cotidiano sem texto embutido.
 * Imagens ficam em public/images/hsk1/<id>.webp.
 */
export const HSK1_IMAGE_BANK: Record<string, HskImageAsset> = {
  // --- Folha 1 (L-P1: Q1-Q5 + L-P2: Q6A) ---
  "drinking-tea": {
    id: "drinking-tea",
    src: "/images/hsk1/drinking-tea.webp",
    altPt: "Uma pessoa sentada à mesa bebendo uma xícara de chá quente",
    tagsHsk: ["喝", "茶", "杯子", "坐"],
  },
  "reading-book": {
    id: "reading-book",
    src: "/images/hsk1/reading-book.webp",
    altPt: "Um estudante lendo um livro aberto na escrivaninha",
    tagsHsk: ["看", "书", "学习", "学生"],
  },
  "sleeping-bed": {
    id: "sleeping-bed",
    src: "/images/hsk1/sleeping-bed.webp",
    altPt: "Uma pessoa dormindo tranquilamente em uma cama sob um cobertor",
    tagsHsk: ["睡觉", "床", "晚上", "休息"],
  },
  "three-apples": {
    id: "three-apples",
    src: "/images/hsk1/three-apples.webp",
    altPt: "Três maçãs vermelhas frescas sobre um prato branco na mesa",
    tagsHsk: ["苹果", "三", "水果", "桌子"],
  },
  "raining-umbrella": {
    id: "raining-umbrella",
    src: "/images/hsk1/raining-umbrella.webp",
    altPt: "Uma pessoa caminhando na rua sob chuva segurando um guarda-chuva",
    tagsHsk: ["下雨", "天气", "走", "冷"],
  },
  "calling-phone": {
    id: "calling-phone",
    src: "/images/hsk1/calling-phone.webp",
    altPt: "Uma mulher sorrindo enquanto fala ao celular",
    tagsHsk: ["打电话", "手机", "说话", "听"],
  },

  // --- Folha 2 (L-P2: Q6B, Q6C, Q7A, Q7B, Q7C, Q8A) ---
  "watching-tv": {
    id: "watching-tv",
    src: "/images/hsk1/watching-tv.webp",
    altPt: "Duas pessoas sentadas no sofá assistindo televisão na sala",
    tagsHsk: ["看", "电视", "家", "坐"],
  },
  "writing-desk": {
    id: "writing-desk",
    src: "/images/hsk1/writing-desk.webp",
    altPt: "Um jovem escrevendo caracteres chineses em um caderno com caneta",
    tagsHsk: ["写", "字", "汉语", "本子"],
  },
  "cat-under-chair": {
    id: "cat-under-chair",
    src: "/images/hsk1/cat-under-chair.webp",
    altPt: "Um gato doméstico deitado debaixo de uma cadeira de madeira",
    tagsHsk: ["猫", "椅子", "下面", "小"],
  },
  "dog-on-sofa": {
    id: "dog-on-sofa",
    src: "/images/hsk1/dog-on-sofa.webp",
    altPt: "Um cachorro pequeno sentado em cima de um sofá",
    tagsHsk: ["狗", "上面", "坐", "小"],
  },
  "cup-on-table": {
    id: "cup-on-table",
    src: "/images/hsk1/cup-on-table.webp",
    altPt: "Uma xícara de água em cima de uma mesa de madeira",
    tagsHsk: ["杯子", "桌子", "上面", "水"],
  },
  "eating-rice": {
    id: "eating-rice",
    src: "/images/hsk1/eating-rice.webp",
    altPt: "Um homem comendo uma tigela de arroz branco com hashis",
    tagsHsk: ["吃", "米饭", "饭", "午饭"],
  },

  // --- Folha 3 (L-P2: Q8B, Q8C, Q9A, Q9B, Q9C, Q10A) ---
  "cooking-kitchen": {
    id: "cooking-kitchen",
    src: "/images/hsk1/cooking-kitchen.webp",
    altPt: "Uma mulher cozinhando em uma frigideira no fogão da cozinha",
    tagsHsk: ["做饭", "菜", "妈妈", "家"],
  },
  "buying-clothes": {
    id: "buying-clothes",
    src: "/images/hsk1/buying-clothes.webp",
    altPt: "Uma jovem olhando roupas em cabides dentro de uma loja",
    tagsHsk: ["买", "衣服", "商店", "钱"],
  },
  "clock-8am": {
    id: "clock-8am",
    src: "/images/hsk1/clock-8am.webp",
    altPt: "Um relógio de parede analógico marcando exatamente oito horas",
    tagsHsk: ["八", "点", "时间", "早上"],
  },
  "clock-330": {
    id: "clock-330",
    src: "/images/hsk1/clock-330.webp",
    altPt: "Um relógio de parede analógico marcando três horas e meia",
    tagsHsk: ["三", "点", "半", "下午"],
  },
  "clock-10am": {
    id: "clock-10am",
    src: "/images/hsk1/clock-10am.webp",
    altPt: "Um relógio de parede analógico marcando exatamente dez horas",
    tagsHsk: ["十", "点", "时间", "上午"],
  },
  "taking-taxi": {
    id: "taking-taxi",
    src: "/images/hsk1/taking-taxi.webp",
    altPt: "Uma pessoa entrando em um táxi amarelo na rua",
    tagsHsk: ["坐", "出租车", "去", "车"],
  },

  // --- Folha 4 (L-P2: Q10B, Q10C + L-P3: Q11-15 -> A, B, C, D) ---
  "riding-train": {
    id: "riding-train",
    src: "/images/hsk1/riding-train.webp",
    altPt: "Um trem de passageiros moderno parado na plataforma da estação",
    tagsHsk: ["火车", "坐", "去", "站"],
  },
  "flying-plane": {
    id: "flying-plane",
    src: "/images/hsk1/flying-plane.webp",
    altPt: "Um avião comercial voando em um céu claro com nuvens leves",
    tagsHsk: ["飞机", "坐", "去", "北京"],
  },
  "doctor-hospital": {
    id: "doctor-hospital",
    src: "/images/hsk1/doctor-hospital.webp",
    altPt: "Um médico de jaleco branco com estetoscópio atendendo em um hospital",
    tagsHsk: ["医生", "医院", "看病", "工作"],
  },
  "teacher-classroom": {
    id: "teacher-classroom",
    src: "/images/hsk1/teacher-classroom.webp",
    altPt: "Uma professora ensinando na frente de um quadro-negro na sala de aula",
    tagsHsk: ["老师", "学校", "学生", "上课"],
  },
  "buying-fruit": {
    id: "buying-fruit",
    src: "/images/hsk1/buying-fruit.webp",
    altPt: "Uma pessoa comprando frutas em uma banca com cestos de maçãs e bananas",
    tagsHsk: ["买", "水果", "苹果", "商店"],
  },
  "working-computer": {
    id: "working-computer",
    src: "/images/hsk1/working-computer.webp",
    altPt: "Um homem trabalhando em um notebook em uma mesa de escritório",
    tagsHsk: ["电脑", "工作", "上班", "打字"],
  },

  // --- Folha 5 (L-P3: E + R-P1: Q21-25) ---
  "watching-movie": {
    id: "watching-movie",
    src: "/images/hsk1/watching-movie.webp",
    altPt: "Dois amigos sentados em poltronas de cinema assistindo a um filme",
    tagsHsk: ["电影", "看", "朋友", "晚上"],
  },
  "bicycle-park": {
    id: "bicycle-park",
    src: "/images/hsk1/bicycle-park.webp",
    altPt: "Uma bicicleta estacionada em um caminho de parque com árvores",
    tagsHsk: ["自行车", "公园", "车", "骑"],
  },
  "hot-coffee": {
    id: "hot-coffee",
    src: "/images/hsk1/hot-coffee.webp",
    altPt: "Uma xícara de café quente soltando vapor sobre um pires",
    tagsHsk: ["咖啡", "喝", "热", "杯子"],
  },
  "family-dinner": {
    id: "family-dinner",
    src: "/images/hsk1/family-dinner.webp",
    altPt: "Pai, mãe e filho sorrindo juntos à mesa durante o jantar",
    tagsHsk: ["家", "爸爸", "妈妈", "吃饭"],
  },
  "playing-football": {
    id: "playing-football",
    src: "/images/hsk1/playing-football.webp",
    altPt: "Dois meninos jogando futebol em um gramado verde",
    tagsHsk: ["踢足球", "运动", "高兴", "朋友"],
  },
  "sunny-beach": {
    id: "sunny-beach",
    src: "/images/hsk1/sunny-beach.webp",
    altPt: "Um dia ensolarado e muito quente com sol forte brilhando no céu",
    tagsHsk: ["热", "天气", "太阳", "今天"],
  },

  // --- Folha 6 (R-P2: A, B, C, D, E + extra) ---
  "student-backpack": {
    id: "student-backpack",
    src: "/images/hsk1/student-backpack.webp",
    altPt: "Um menino com mochila nas costas caminhando para a escola",
    tagsHsk: ["上学", "学校", "学生", "去"],
  },
  "listening-music": {
    id: "listening-music",
    src: "/images/hsk1/listening-music.webp",
    altPt: "Uma jovem usando fones de ouvido relaxando enquanto ouve música",
    tagsHsk: ["听", "音乐", "喜欢", "休息"],
  },
  "eating-noodles": {
    id: "eating-noodles",
    src: "/images/hsk1/eating-noodles.webp",
    altPt: "Uma tigela de macarrão chinês fumegante com hashis ao lado",
    tagsHsk: ["面条", "吃", "饭店", "午饭"],
  },
  "hotel-room": {
    id: "hotel-room",
    src: "/images/hsk1/hotel-room.webp",
    altPt: "Um quarto de hotel organizado com cama, abajur e mala de viagem",
    tagsHsk: ["房间", "住", "宾馆", "大"],
  },
  "library-books": {
    id: "library-books",
    src: "/images/hsk1/library-books.webp",
    altPt: "Estantes cheias de livros em uma biblioteca silenciosa com mesa de leitura",
    tagsHsk: ["图书馆", "书", "看书", "学习"],
  },
};

