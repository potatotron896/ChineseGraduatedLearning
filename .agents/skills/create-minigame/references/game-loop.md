# Game Loop: Mistério, Combate RE1, Idioma, Áudio e Controles

Este guia consolida o funcionamento em tempo real da engine PS1 do WenDu: estrutura narrativa de mistério, máquina de estados, combate estilo Resident Evil 1, camada agnóstica de idioma, áudio híbrido e suporte a PC, Mobile e controles Xbox/PS5.

---

## 1. Estrutura de 3 Atos e Mistério Obrigatório

Nenhum episódio é apenas "ache a chave e saia". Todo minijogo precisa ter uma **Pergunta Central de Mistério** ligada à história original:

- **Ato 1 — Orientação (Sala 1, segura):** apresenta o local, o objetivo de fuga e a **pergunta do mistério** (ex: *"Por que o elevador sempre trava no 6º andar e quem deixou essa chave?"*) através do 1º bilhete ou placa.
- **Ato 2 — Tensão e Cruzamento (Salas 2–3):** introduz inimigos/pressão de recurso, gravações de rádio e pistas fragmentadas que só fazem sentido quando o jogador lê e conecta informações entre salas.
- **Ato 3 — Clímax e Revelação (Sala Final):** última tranca linguística sob pressão, **revelação principal** do que aconteceu ali e fuga.
- **Arquivo Secreto (opcional):** 1 documento escondido fora da rota principal que entrega contexto extra da lore para quem explora 100% das salas.

---

## 2. Máquina de Estados (`GamePhase`)

Apenas `exploring` avança o tempo da ameaça, movimento de inimigos e consumo de bateria:

| `GamePhase` | Perigo/IA roda? | Descrição |
|---|---|---|
| `exploring` | **Sim** | Movimentação, lanterna, mira/tiro e perseguição de inimigos |
| `hiding` | **Sim** | Jogador dentro de esconderijo em 1ª pessoa (lanterna apagada, IA pode patrulhar/procurar) |
| `reading` | Não (pausa) | Leitura de bilhete/placa em close-up DOM + mini-inspetor |
| `dialogue` | Não (pausa) | Conversa com NPC / interfone / rádio interativo |
| `puzzle` | Não (pausa) | Painel de caracteres/radicais, seleção ou sequência |
| `inventory` | Não (pausa) | Tela clássica de slots (usar/combinar/examinar item) |
| `door-transition` | Não | Tela preta curta (`~0.8 s`) + som de porta + troca de sala |
| `paused` | Não | Menu de pausa, configurações (Tank Controls, volume, resolução) |
| `dead` | Não | Tela de morte (ver regra abaixo) |
| `victory` | Não | Tela de resultado, Rank `S/A/B/C`, recompensas e palavras usadas |

### Tela de Morte (`dead`)
- Em **`saveMode: "none"`** (episódios de 5–10 min): exibe duas opções claras:
  1. **"Tentar sala novamente"** — reinicia apenas a sala atual com HP mínimo restaurado (`50%`) e soma `+1` morte no cálculo do Rank.
  2. **"Reiniciar episódio"** — recomeça do zero (ideal para buscar Rank `S`).
- Em **`saveMode: "save-room"`** (capítulos longos): recarrega o último `GameSaveState` salvo (ou permite reiniciar o capítulo).

---

## 3. Combate RE1 e Bestiário v1

### Mecânica da Pistola (Lock-on)
- Ao segurar **Mirar**, o personagem para de andar (ou anda devagar) e trava automaticamente no inimigo vivo mais próximo dentro de um cone frontal de `±45°` e alcance de `8.0 m`.
- **Escassez:** episódios de 5–10 min colocam `6 a 10` balas distribuídas no cenário (muitas vezes indicadas por pistas escritas/rádio) e `1 a 2` itens de cura (Erva/Kit Médico).
- **Feedback:** flash na ponta da arma (`muzzleFlash`), som de tiro, recuo/stagger no inimigo (`0.35 s`) e vibração leve no controle.

### Arquétipos Padronizados (v1)

| `archetype` | HP | Velocidade | Dano | Comportamento |
|---|---|---|---|---|
| `infected_walker` | `60` (~3 tiros) | `1.35 m/s` | `25` | Anda mancando em direção ao jogador; recua ao levar tiro; fácil de contornar em corredores largos |
| `crawler` | `35` (~2 tiros) | `2.35 m/s` | `18` | Baixo e rápido; avança em rajadas curtas; força o jogador a usar lock-on rápido ou fugir pela porta |

### Máquina de Estados da IA
`idle` (aguarda jogador entrar no raio de visão/som `6.5 m`) → `chase` (segue em linha reta contornando AABBs) → `searching` (perdeu linha de visão: vai até `lastKnownPos`, procura por `5 s` e se afasta para ponto `≥ 4.0 m` do esconderijo) → `attack` (alcance `≤ 0.95 m`, cooldown `1.4 s`) → `staggered` (ao levar tiro) → `dead` (corpo permanece na sala e grava `defeatedFlag`).

### Quantidade de Inimigos e Balanceamento de Munição/Cura
Com a pistola causando **`20` de dano** por tiro (`infected_walker` = 3 tiros; `crawler` = 2 tiros):
- **Curto `escape` / `mystery` (5–10 min):** `0` inimigos.
- **Curto `survival` (5–10 min, 3–5 salas):** **`1 a 3` inimigos** (Sala 1 sempre segura).
- **Capítulo longo `survival` (25–60 min, 10–20 salas):** **`6 a 12` inimigos** (~0,5/sala; Save Rooms têm `0`).
- **Munição base:** entre **`1.3×` e `1.6×` os `tirosPerfeitos`** (`Σ ceil(enemy.hp / 20)`). O `check-minigame.mjs` reprova `< 1.2×` (injusto, salvo rota pura de fuga) e `> 2.0×` (excesso de munição).
- **Cura (Erva/Kit = `+50 HP`):** `1` garantida (+ `1` opcional) em episódios curtos `survival`; `1` a cada ~3 inimigos em capítulos longos.

### Dificuldade Adaptativa (`difficultyTier: 1..5`)
Baseada no `PlayerMinigameProfile` (ver `save-game.md`). Começa no **Tier 2 (Padrão)**, sobe quando o jogador completa episódios sem morrer com Rank A/S e desce suavemente após múltiplas mortes. Nunca altera puzzles nem quebra alcançabilidade — ajusta apenas multiplicadores seguros (o jogador pode travar em *Fácil / Padrão / Difícil* nas configurações):

| Tier | Munição nas caixas | Velocidade/Dano inimigo | Extra |
|---|---|---|---|
| `1` (Assistido) | `+25%` | `-15%` | `+1` cura extra se morreu recentemente |
| `2 – 3` (Padrão) | Base (`1.3× – 1.6×`) | Base (`100%`) | — |
| `4 – 5` (Veterano) | Enxuta (mín. `1.2×`) | `+10% a +15%` | Consumo de lanterna `+15%` |

### Esconderijos em 1ª Pessoa (`hidingSpot`)
Para sobreviver quando acabar a munição ou economizar balas:
- Móveis (`locker`, `cabinet`, `under_desk`) podem declarar `hidingSpot: { peekPos, peekYaw, maxYawOffset?: 25 }`.
- Ao interagir, a fase vai para `hiding`, a **lanterna apaga automaticamente** e a câmera muda para **1ª pessoa** em `peekPos` com overlay PS1 de fresta/grade e rotação lateral suave (`±25°`).
- **Regra de linha de visão (Raycast):**
  - **Entrou fora da vista do inimigo:** IA entra em `searching` até `lastKnownPos`, procura por `5 s` (podendo passar diante da fresta) e depois recua obrigatoriamente para `≥ 4.0 m` do esconderijo (trava anti-soft-lock).
  - **Entrou sob linha de visão direta:** o inimigo marca o esconderijo como `spotted`, vai até lá e puxa o jogador para fora (aplicando dano e devolvendo controle para fuga).

---

## 4. Inspetor Tático e Cálculo de Rank (`S / A / B / C`)

- **Leitura sem punição punitiva:** abrir o mini-inspetor de palavras (fonética, tradução em PT-BR e áudio) **nunca consome bateria nem HP**, para incentivar o aluno a consultar quando precisar.
- **Impacto apenas no Rank:** cada consulta soma `+1` em `stats.hintsUsed`.

### Critério padrão de Rank (ajustável por episódio)
- **Rank `S`:** `0` mortes, `≤ 2` dicas usadas, dano total `< 30` e dentro do tempo-alvo do episódio.
- **Rank `A`:** `0` mortes e `≤ 6` dicas usadas.
- **Rank `B`:** `≤ 1` morte ou `≤ 12` dicas usadas.
- **Rank `C`:** conclusão acima desses limites (sempre desbloqueia recompensa base e lista de palavras).

Na tela de **`victory`**, o jogador vê o Rank, moedas/conquista desbloqueadas e a lista **"Palavras que você decifrou para sobreviver"**, com botão de 1 clique para enviar ao `/vocabulario` ou `/revisar`.

---

## 5. Contrato do `LanguageAdapter` (Agnóstico de Idioma)

A engine 3D nunca importa `WORD_LEXICON` ou `CHARACTER_DICTIONARY` diretamente. Toda interação linguística passa por um adaptador por idioma (`zh` hoje; `ja`, `ko`, `es`, `en` no futuro):

```ts
export interface GameTextToken {
  surface: string;          // ex: "出口"
  phonetic?: string;        // ex: "chūkǒu"
  meaningPt: string;        // ex: "saída"
  level?: number;           // ex: 1 (HSK 1)
  audioUrl?: string;
  components?: Array<{ symbol: string; meaningPt: string }>;
}

export interface LanguageAdapter {
  code: string;             // "zh", "ja", ...
  tokenize(text: string): GameTextToken[];
  lookup(word: string): GameTextToken | null;
  getGlyphComponents?(char: string): Array<{ symbol: string; meaningPt: string }>;
  validatePuzzleAnswer(puzzleId: string, input: string, expected: string): boolean;
}
```

---

## 6. Controles Unificados (PC, Mobile, Xbox e PS5)

- **Movimentação padrão:** relativo à câmera com **continuidade no corte** (mantém a direção anterior enquanto o jogador segurar o analógico/tecla durante a troca de câmera).
- **Opção nas configurações:** **Tank Controls** clássico (frente/trás + girar no eixo) para fãs de RE1.
- **Detecção automática de dispositivo:** exibe prompts da HUD conforme o último input usado (`Teclado`, `Touch`, `Xbox`, `PS5 DualSense`).

| Ação abstrata | Teclado (PC) | Xbox | PS5 (DualSense) | Mobile (Touch) |
|---|---|---|---|---|
| Mover | `WASD` / Setas | Analógico Esq. / D-Pad | Analógico Esq. / D-Pad | Joystick virtual esq. |
| Correr | `Shift` | `B` / `LB` | `○` / `L1` | Segurar borda do joystick / botão |
| Interagir / Confirmar | `E` / `Espaço` / `Enter` | `A` | `✕` | Botão `Ação` |
| Mirar (Lock-on) | Botão Dir. / `Q` | `LT` | `L2` | Botão `Mirar` |
| Atirar | Botão Esq. / `F` | `RT` | `R2` | Botão `Atirar` |
| Inventário | `I` / `Tab` | `Y` | `△` | Botão `Bolsa` |
| Lanterna | `L` | `X` | `□` | Botão `Luz` |
| Pausar / Voltar | `Esc` | `Menu` / `B` | `Options` / `○` | Botão `Pause` |

- **Vibração / Rumble (Gamepad API):** quando `gamepad.vibrationActuator` estiver disponível (Xbox/PS5), dispara pulso curto ao atirar (`weak: 0.4, strong: 0.2, 80 ms`) e pulso mais forte ao levar dano (`weak: 0.6, strong: 0.8, 180 ms`), com toggle nas configurações.

---

## 7. Áudio Híbrido (Web Audio API + CC0 + TTS)

- **Isolamento do leitor:** ao montar `/jogos/[slug]`, pausa automaticamente o `BackgroundMusicPlayer` global do WenDu; ao sair, restaura o estado anterior.
- **Mixer de 3 canais:** `BGM` (ambiente/tensão/Save Room), `SFX` (passos, portas, tiros, sustos, UI) e `Voice` (rádios/diálogos), cada um com volume ajustável.
- **Camada híbrida de SFX:**
  - **Fallback procedural em Web Audio API:** estática de rádio, clique retrô de inventário, bipe de painel, drone grave de corredor e tiro seco já funcionam sem nenhum arquivo externo.
  - **Assets CC0 opcionais (`public/audio/minigames/sfx/`):** `.ogg`/`.mp3` curtos para passos, porta rangendo, chuva e trilha de Save Room. Se um arquivo não existir, a engine cai silenciosamente no som procedural.
- **Vozes:** reutiliza o pipeline `msedge-tts` das histórias (`public/audio/minigames/<slug>/`).

---

## 8. Exibição na Plataforma (Rotas)

- **`/jogos` (Hub no Header):** catálogo de episódios com filtro por nível/duração/formato, exibição do melhor Rank e botão *"Continuar"* quando houver `GameSaveState`.
- **`/stories/[slug]` (Atalho contextual):** card discreto exibido apenas nas histórias que possuem episódio jogável.
- **`/jogos/[slug]` (Tela de Jogo):** página dedicada ocupando `100dvh` sem Header/Footer (evita scroll acidental e conflito de atalhos), com botão de Fullscreen e saída segura para o WenDu.

