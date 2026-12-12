# Design Document: A Última Chave do Sexto Andar (`a-ultima-chave-do-sexto-andar`)

- **História de origem:** [a-ultima-chave-do-sexto-andar](file:///c:/Users/Marlo/OneDrive/Documentos/Git/ChineseGraduatedLearning/src/data/stories/a-ultima-chave-do-sexto-andar.ts) (`HSK 1.5`, Mandarim `zh`)
- **Bíblia de referência:** [bible.md](file:///c:/Users/Marlo/OneDrive/Documentos/Git/ChineseGraduatedLearning/content/stories/a-ultima-chave-do-sexto-andar/bible.md)
- **Formato:** `escape` (Furtividade pura, fiel à história — Paul é um chaveiro de 34 anos **sem armas**; sobrevive trancando portas, esquivando e usando esconderijos em 1ª pessoa `hidingSpot`)
- **Escopo:** Capítulo longo completo (`20–30 min`, `9 salas`: `3` externas `outdoor` + `6` internas `indoor`, `2` Save Rooms)
- **Save System:** `saveMode: "save-room"` (Máquina de Escrever + Baú de Itens)
- **Assets nesta fase:** Props procedurais (`ps1-models.ts`) + `.glb`s existentes em `public/models/minigames/` (`protagonist.glb`, `infected_walker.glb`, `crawler.glb`, `typewriter.glb`, `office_chair.glb`, `desk_lamp.glb`, `police_car.glb`, `vending_machine.glb`, `dead_tree.glb`), prontos para troca futura via `modelUrl`.

---

## 1. Avaliação de Encaixe & Mistério Central

- **Encaixe:** A história possui espaços físicos fortemente delimitados em sequência narrativa clara: apartamento 602, corredor do 6º andar, apartamento da Vovó Mary, telhado sob chuva, estrada bloqueada por carros, lojinha na beira da estrada, saguão/sala da velha estação na encosta e o portão de ferro da montanha. Há ameaça biológica (infectados atraídos por som) e humana (agentes da Grande Empresa).
- **Pergunta Central de Mistério:** *"Por que a água da torneira está deixando os moradores violentos e por que a Grande Empresa fechou todas as estradas de Raccoon City antes do amanhecer?"*
- **Revelação (Ato 3):** A Grande Empresa (`大公司`) contaminou/escondeu o problema da água e bloqueou as estradas para impedir que sobreviventes contem ao mundo lá fora. A única saída real fica na velha estação da encosta — um portão antigo sem chave cuja fechadura é idêntica à da Vovó Mary, que Paul consertou na manhã do dia 28/09.
- **Objetivo Final (`goal.type: "escape"`):** Sobreviver do 6º andar até a encosta da montanha, recuperar/usar a ferramenta de chaveiro certa e resolver a tranca final do Portão da Montanha (`山门出口`) antes que os agentes alcancem o grupo.

---

## 2. Estrutura em 3 Atos & Grafo de Salas (9 Salas — Zero Soft-Lock)

### Ato 1 — O Prédio do Sexto Andar (Arco 1: Caps. 1–4)

1. **`apt_602` (`indoor`, `theme: "old_apartment"`, `isSaveRoom: true`, Segura — Sala Inicial)**
   - **Save Room 1:** Máquina de Escrever (`typewriter.glb`) + Baú de Itens + `desk_lamp.glb`.
   - **Estímulos:**
     - `doc-water-note`: Bilhete/diário inicial na mesa — Paul anota o gosto estranho da água da torneira (`水很奇怪`), apresenta a pergunta central do mistério e a 1ª pista (aviso sussurrado do vizinho Peter no elevador).
     - `item-clean-water` (`heal`): Garrafa de água comprada (cura).
     - `item-battery-1` (`battery`): Pilha extra na estante.
   - **Saída:** Porta para `sixth_floor_hall` (destrancada).

2. **`sixth_floor_hall` (`indoor`, `theme: "old_apartment"`, 1 `infected_walker`)**
   - **Layout:** Corredor largo (`≥ 2.8 m`) com elevador quebrado, caixas/móveis caídos (`chair_fallen`) e **2 armários (`locker` com `hidingSpot`)** para apagar a lanterna e despistar o infectado.
   - **Puzzle 1 (`choose-door` — As Portas no Escuro):** Sem luz no corredor, o jogador lê as placas/avisos (`奶奶家` Apto da Vovó Mary vs. `电梯` Elevador quebrado vs. `四楼` Escada do 4º andar com barulho de infectados). Escolher `奶奶家` destranca a entrada de `grandma_mary_apt`.

3. **`grandma_mary_apt` (`indoor`, `theme: "old_apartment"`, Segura)**
   - **Estímulos:**
     - `doc-mary-lock`: Registro/lembrança de Paul sobre o conserto da manhã de 28/09 (`奶奶家的门很老，锁和别的锁不一样`). Pista fundamental para o Ato 3!
     - **Item-chave:** **Última Chave do Telhado (`item-roof-key`)** sobre a mesa.
     - `item-battery-2` (`battery`) opcional.
   - **Conexão:** Retorna ao `sixth_floor_hall` e abre a porta do telhado (`lockedByItemId: "item-roof-key"`).

4. **`stairwell_roof` (`environment: "outdoor"`, `weather: "rain"`, `theme: "old_apartment"`, 1 `crawler` + 1 `hidingSpot`)**
   - **Layout:** Saída para o telhado sob chuva noturna; caixas/estrutura para contornar o `crawler` + 1 abrigo/cabine (`hidingSpot`).
   - **Diálogo 1 (`dlg-sarah-roof`):** Encontro com **Sarah** (`萨拉`), que alerta em voz baixa sobre os sons lá embaixo (`不要说话，下面有人`). Escolhas por compreensão em Mandarim garantem acesso seguro à descida externa rumo ao carro (`blocked_road`).

---

### Ato 2 — A Estrada Bloqueada & A Lojinha (Arco 2: Caps. 5–6)

5. **`blocked_road` (`environment: "outdoor"`, `weather: "none"`, `theme: "police_station"`, 1 `infected_walker`)**
   - **Layout:** Estrada cercada por carros parados (`police_car.glb`, `crate`) com espaço amplo para esquiva entre os veículos; `vending_machine.glb` com pilha extra (`item-battery-3`).
   - **Estímulos:** Placa na beira da estrada (`路边小店` Lojinha) e rádio/aviso de estrada fechada (`前面的路坏了，不能过`).
   - **Saída:** Porta da frente da lojinha (`roadside_shop`, destrancada).

6. **`roadside_shop` (`indoor`, `theme: "bookstore"`, `isSaveRoom: true`, Segura)**
   - **Save Room 2:** Máquina de Escrever (`typewriter.glb`) + Baú de Itens + garrafa de água (`heal`).
   - **Diálogo 2 (`dlg-jack-shop`):** Conversa com **Jack** (`杰克`), que está com a perna machucada (`我的腿很疼，不能走快`). Ele revela que a Grande Empresa (`大公司`) fechou a estrada principal e indica o caminho da velha estação na encosta da montanha (`山边有一个老站`).
   - **Puzzle 2 (`sequence` — Travar a Frente e Sair pelos Fundos):** Quando infectados começam a bater na porta da frente, o jogador precisa executar a sequência correta descrita por Jack (`桌子 → 门 → 后门`: apoiar a mesa na porta, checar o silêncio e abrir a saída dos fundos) para destrancar a passagem para `station_hall`.

---

### Ato 3 — A Velha Estação & O Portão da Montanha (Arco 2: Caps. 7–10)

7. **`station_hall` (`indoor`, `theme: "police_station"`, 1 perseguidor `infected_walker` / agente + 2 `locker` `hidingSpot`s)**
   - **Layout:** Saguão escuro da velha estação sem trens (`这里没有火车了`). Dois armários (`hidingSpot`) para se esconder quando os homens da Grande Empresa entram patrulhando.
   - **Revelação & Arquivo Secreto:**
     - `doc-company-order` (**Arquivo Secreto opcional**, fora da rota principal): Ordem interna da Grande Empresa confirmando o encobrimento da água contaminada (`公司不想让外面的人知道水的事`).
     - Pista de direção para a sala dos fundos (`station_office`).

8. **`station_office` (`indoor`, `theme: "old_apartment"`, Segura)**
   - **Puzzle 3 (`glyph-panel` — Caixa de Ferramentas da Estação):** Painel linguístico baseado na pista da Vovó Mary e na rota de Jack (combinar os caracteres `老` + `锁` + `山` + `门`).
   - **Recompensa:** **Ferramenta Antiga de Chaveiro (`item-old-lockpick`)** + `item-clean-water-2` (`heal`).
   - **Saída:** Porta dos fundos levando diretamente à encosta (`mountain_gate`).

9. **`mountain_gate` (`environment: "outdoor"`, `weather: "rain"`, `theme: "old_apartment"`, Clímax: 1 `crawler` ou agente patrulhando + `hidingSpot`)**
   - **Layout:** Encosta da montanha sob chuva, `dead_tree.glb`, cercas e o grande portão de ferro (`山门出口`) cuja fechadura antiga é idêntica à da Vovó Mary (`和奶奶家的锁一样`).
   - **Puzzle 4 (`choose-door` / sequência final no Portão):** Sob pressão (evitando/despistando o perseguidor na área), o jogador usa `item-old-lockpick` e resolve a última verificação linguística no painel/fechadura do portão (`打开锁 → 弄坏锁 → 离开`) para abrir o portão, travar a fechadura por fora impedindo a perseguição e cruzar rumo ao amanhecer (`isExitGoal: true` → `victory`).

---

## 3. Puzzles, Diálogos & Vocabulário (100% HSK 1–1.5 da História)

| Elemento | Tipo | Sala | Pista necessária (`requiredClueIds`) | Vocabulário usado |
|---|---|---|---|---|
| **Puzzle 1** | `choose-door` | `sixth_floor_hall` | `doc-water-note` (`apt_602`) | `奶奶家`, `电梯`, `四楼`, `门`, `危险` |
| **Diálogo 1** | `DialogueDef` (Sarah) | `stairwell_roof` | — (gatilho ao aproximar) | `不要`, `说话`, `下面`, `声音`, `一起`, `走` |
| **Diálogo 2** | `DialogueDef` (Jack) | `roadside_shop` | — | `腿`, `疼`, `大公司`, `山`, `老`, `站`, `办法` |
| **Puzzle 2** | `sequence` | `roadside_shop` | `dlg-jack-shop` | `桌子`, `门`, `安静`, `后门`, `快` |
| **Puzzle 3** | `glyph-panel` | `station_office` | `doc-mary-lock` + `dlg-jack-shop` | `老`, `锁`, `山`, `门` |
| **Puzzle 4** | `sequence` / `choose-door` | `mountain_gate` | `doc-mary-lock` + `item-old-lockpick` | `钥匙`, `一样`, `锁`, `坏`, `安全`, `离开` |

- **Regra linguística:** Todo token em bilhetes, placas, diálogos e puzzles deve existir em `WORD_LEXICON` / `CHARACTER_DICTIONARY` no nível HSK 1–2 (respeitando o degrau `1.5` da história).

---

## 4. Balanceamento de Furtividade (Sem Armas)

- **Combate:** Desativado (`startingWeapon: false`, `startingAmmo: 0`, `format: "escape"`). O jogador não mata inimigos — sobrevive por posicionamento, leitura rápida, trancas e esconderijos.
- **Inimigos totais:** `4` distribuídos em 4 salas (`sixth_floor_hall`, `stairwell_roof`, `blocked_road`, `station_hall` + `mountain_gate` clímax — ou `5` no máximo, todos em salas com `≥ 2.8 m` de largura ou obstáculos contornáveis).
- **Esconderijos (`hidingSpot`):** Presentes em todas as salas internas com inimigos e nas áreas externas críticas, permitindo apagar a lanterna em 1ª pessoa e aguardar o inimigo perder o rastro (`5 s` + recuo `≥ 4 m`).
- **Recursos:** `3–4` pilhas de lanterna (`battery`) e `2–3` garrafas de água comprada (`heal`), garantindo conclusão justa mesmo para quem errar rotas.

---

## 5. Plano de Implementação (Próxima Etapa após Aprovação)

1. Criar `src/data/minigames/a-ultima-chave-do-sexto-andar.ts` com `schemaVersion: 1`, `episodeVersion: 1`, 9 salas com câmeras fixas cobrindo 100% do piso caminhável.
2. Registrar o episódio em `src/data/minigames/index.ts` e adicionar conquista em `src/data/badges.ts`.
3. Validar com `node scripts/check-minigame.mjs a-ultima-chave-do-sexto-andar` (zero soft-lock, geometria, raycast de câmeras, vocabulário HSK e diálogos).
4. Revisar screenshots de todas as câmeras via `?debug=1`.

