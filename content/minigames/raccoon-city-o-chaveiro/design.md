# Design Document: Raccoon City — A Noite do Chaveiro (`raccoon-city-o-chaveiro`)

- **História de origem:** [noite-de-chuva-em-raccoon-city](file:///c:/Users/Marlo/OneDrive/Documentos/Git/ChineseGraduatedLearning/src/data/stories/noite-de-chuva-em-raccoon-city.ts) (`HSK 2`, Mandarim `zh`)
- **Formato:** `survival` (combate RE1 com lock-on + esconderijos em 1ª pessoa)
- **Escopo:** Capítulo completo (`25–35 min`, `10 salas`: `2` externas `outdoor` + `8` internas `indoor`, `2` Save Rooms)
- **Save System:** `saveMode: "save-room"` (Máquina de Escrever + Baú de Itens)
- **Assets nesta fase:** 100% **props procedurais** (`ps1-models.ts`) + `.glb`s já existentes (`protagonist`, `infected_walker`, `dead_tree`, `office_chair`, `vending_machine`), prontos para troca futura via `modelUrl`.

---

## 1. Avaliação de Encaixe & Mistério Central

- **Encaixe:** A história tem espaços físicos delimitados (rua chuvosa interditada, oficina/guarita do chaveiro, delegacia, enfermaria do hospital, subsolo e plataforma do trem) e ameaça biológica clara.
- **Pergunta Central de Mistério:** *"Por que os próprios policiais e o chaveiro da cidade trancaram os portões de Raccoon City por dentro antes de desaparecerem?"*
- **Revelação (Ato 3):** O vírus da Umbrella (`保护伞`) vazou pelo subsolo; o chaveiro forjou cópias de emergência das chaves para os sobreviventes enquanto o chefe trancava as alas com senhas direcionais para conter o surto antes do último trem partir.
- **Objetivo Final (`goal.type: "escape"`):** Coletar o Cartão do Trem (`火车卡`) no subsolo e destrancar o portão da plataforma (`站台出口`) antes do amanhecer.

---

## 2. Estrutura em 3 Atos & Grafo de Salas (Zero Soft-Lock)

### Ato 1 — As Ruas Vazias (`outdoor` → Save Room 1)
1. **`street_main` (`environment: "outdoor"`, `weather: "rain"`, Segura)**
   - **Clima:** Rua principal cercada por meio-fio, postes de luz, carros/caixas e `vending_machine` (contém `battery` extra).
   - **Estímulos:** Bilhete inicial no capô/mesa (`doc-street-note` — apresenta o objetivo e a pergunta do mistério) + diálogo por rádio/interfone com Claire (`dlg-claire-street`).
   - **Saída:** Porta para `alley_locksmith` (destrancada).
2. **`alley_locksmith` (`environment: "outdoor"`, `weather: "rain"`, 1 `infected_walker`)**
   - **Layout:** Beco amplo (`9×9 m`) com caixas (`crate`) contornáveis para esquiva.
   - **Puzzle 1 (`choose-door`):** Placas na parede (`锁匠铺` Oficina do Chaveiro vs. `死胡同` Beco Sem Saída) — ler a placa certa destranca a entrada da oficina.
3. **`locksmith_shop` (`indoor`, `isSaveRoom: true`, Segura)**
   - **Save Room 1:** Máquina de Escrever + Baú de Itens + música calma.
   - **Recompensa:** **Chave de Ferro (`item-iron-key`)** sobre a bancada (`desk`) + bilhete do chaveiro (`doc-locksmith-diary`) explicando as trancas da delegacia + munição 9mm.
   - **Conexão:** Leva de volta para `street_main` / entrada de `police_lobby`.

### Ato 2 — A Delegacia & O Loop de Chaves (`indoor`, Tensão & Atalhos)
4. **`police_lobby` (`indoor`, `theme: "police_station"`, Hub Central)**
   - **Conexões:**
     - Porta Norte → `east_corridor` (aberta com `item-iron-key`).
     - Porta Oeste → `radio_office` (trancada por dentro — **atalho** destravado ao passar por `radio_office`).
     - Escada/Porta Sul → `hospital_ward` (trancada pelo puzzle `puz-evac-sequence`).
   - **Evolução de sala (Ato 1 → Ato 3):** segura na primeira passagem; ao retornar com `item-bronze-key` (ou após `puz-evac-sequence`), ganha 1 `crawler` patrulhando o saguão, incentivando o uso do atalho por `radio_office`.
5. **`east_corridor` (`indoor`, `theme: "police_station"`, 1 `infected_walker` + 1 `crawler`)**
   - **Esconderijo:** 2 armários (`locker` com `hidingSpot`) para apagar a lanterna e despistar inimigos em 1ª pessoa.
   - **Itens:** Erva de cura (`heal`) e munição.
6. **`armory_archive` (`indoor`, `theme: "police_station"`, Segura)**
   - **Puzzle 2 (`glyph-panel`):** Painel de 2 caracteres baseado no relatório de ocorrências (`doc-armory-report`: direção `东·北`).
   - **Recompensa:** **Escopeta 12G (`weapon: "shotgun"`)** + cartuchos + **Chave de Bronze (`item-bronze-key`)**.
7. **`radio_office` (`indoor`, `theme: "police_station"`, 1 `robot_stalker` opcional / contornável)**
   - **Puzzle 3 (`sequence`):** Transmissão de rádio (`rad-evac-order`) descreve a ordem de evacuação (`警察局 → 医院 → 地下`). Acionar os 3 interruptores na ordem destranca a passagem para o Hospital e abre o atalho para `police_lobby`.

### Ato 3 — Hospital, Subsolo & O Trem (`indoor` → `outdoor`, Clímax)
8. **`hospital_ward` (`indoor`, `theme: "hospital"`, `isSaveRoom: true`, Segura)**
   - **Save Room 2:** Máquina de Escrever + Baú de Itens + erva de cura (`heal`) + pilha (`battery`).
   - **Porta:** Acesso ao `underground_lab` (abre com `item-bronze-key`).
9. **`underground_lab` (`indoor`, `theme: "hospital"`, 1 `infected_walker` + 1 `alien_lurker`)**
   - **Revelação:** Documento final (`doc-umbrella-truth`) + **Arquivo Secreto opcional** fora da rota (`doc-secret-memo`).
   - **Item-chave:** **Cartão do Trem (`item-train-card`)**.
10. **`train_platform` (`environment: "outdoor"`, `weather: "rain"`, Clímax: 1 `crawler` + 1 `infected_walker`)**
    - **Clímax:** Plataforma externa sob chuva; usar `item-train-card` no painel da cabine (`站台出口`) dispara a fuga no trem antes do amanhecer (`victory`).

---

## 3. Balanceamento & Vocabulário (HSK 1–2)

- **Inimigos totais:** `7` (distribuídos em 5 salas de combate; todas com `≥ 2.6 m` de largura ou obstáculos contornáveis + 2 armários `hidingSpot`).
- **Munição planejada:** `1.4×` os tiros perfeitos, ajustada pelo `difficultyTier` adaptativo (`1..5`), além de Faca Tática e Escopeta 12G no Ato 2.
- **Vocabulário-chave (100% dentro do léxico da história):** `警察局`, `锁匠`, `钥匙`, `医院`, `地下`, `火车`, `出口`, `危险`, `东`, `北`, `保护伞`, `药`.

---

## 4. Plano de Assets (Procedural Agora → `.glb` Depois)

| Sala / Elemento | Fase 1 (Procedural imediato) | Fase 2 (Troca futura via `modelUrl`) |
|---|---|---|
| Rua & Beco (`outdoor`) | Meio-fio, postes, `crate`, `vending_machine.glb`, `dead_tree.glb` | Kit Rua 90s (viatura, lixeira, hidrante, poste detalhado) |
| Oficina do Chaveiro | `desk`, `cabinet`, `savePoint`, `storageBox` | Bancada de chaveiro com painel de chaves |
| Delegacia & Arquivo | `monitor_desk`, `locker` (`hidingSpot`), `radio_table`, `office_chair.glb` | Kit Delegacia PS1 (atlas `256×256`) |
| Hospital & Subsolo | `cabinet`, `generator`, `server_rack`, `savePoint`, `storageBox` | Kit Hospital / Lab Umbrella |
