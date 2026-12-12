---
name: create-minigame
description: Protocolo para projetar, criar, revisar e validar minijogos 2.5D de survival horror estilo Resident Evil 2 (1998) / RE1 Remake (cenários pré-renderizados + personagens .glb) ligados às histórias do WenDu (文读). Cobre avaliação de encaixe da história, gameloop, as 5 mecânicas core, combate com lock-on, grafo de salas, câmeras fixas pré-renderizadas (integrado com create-re2-backdrop e create-ps1-assets), puzzles linguísticos, motor agnóstico de idioma, save game e validação automática (sem soft-lock). Use quando o usuário pedir um jogo, minijogo, fase, episódio ou capítulo jogável para uma história.
---

# Skill: Minijogos PS1 por História (`create-minigame`)

Use esta skill para **criar, continuar, revisar ou validar** um minijogo 3D ligado a uma história do WenDu. Existe **uma engine PS1 compartilhada**; cada episódio é só **dados** plugados nela.

## Princípios inegociáveis

1. **Ler a língua é a mecânica de sobrevivência**, não um quiz colado por cima. Se o puzzle funciona sem ler, redesenhe.
2. **Engine agnóstica de idioma.** A engine nunca menciona Hanzi/Pinyin/HSK. Ela fala só `text`, `tokens` (`phonetic`, `translation`, `audioUrl`) e `puzzle`. O idioma entra por um **LanguageAdapter** (hoje `zh`, via `WORD_LEXICON` e `CHARACTER_DICTIONARY`).
3. **Vocabulário da história.** Bilhetes, placas e puzzles usam o vocabulário da história de origem e no mesmo nível (HSK). Nunca invente palavras fora do léxico sem cadastrá-las.
4. **Nunca soft-lock.** O jogador sempre consegue terminar. Isso é provado por script, não por fé.
5. **Os números vêm do script.** Alcançabilidade, cobertura de câmera e colisão saem do `check-minigame`, nunca de estimativa.
6. **Escopo curto primeiro.** Episódio de 5–10 min, 3–5 salas. Capítulos longos só quando pedido.
7. **Tom do produto.** Siga `PRODUCT.md`/`DESIGN.md`: silencioso e erudito. Terror por atmosfera e tensão, sem gamificação barulhenta (sem confete, sem mascote).

## Etapa 1: Avaliar o encaixe da história

Responda antes de qualquer código (registre em `content/minigames/<slug>/design.md`):

- Há **lugar físico delimitado** — seja interno (prédio, delegacia, vagão, loja) ou **externo cercado** (beco, pátio, rua interditada, estacionamento, plataforma de estação, trilha cercada)? Há **conflito/ameaça**?
- Qual formato: `survival` (com inimigos), `escape` (sem combate), `mystery` (investigação)?
- Qual o objetivo final modular (ver abaixo)?
- Se a história não permite, **diga que não encaixa** e não force.

## Etapa 2: Gameloop

Ciclo de 4 momentos:

1. **Objetivo + pressão:** objetivo claro (sair, religar, achar) com 1 recurso limitado (bateria da lanterna, munição, tempo da ameaça).
2. **Encontrar:** objetos-chave, sinais no ambiente (placas, avisos) e arquivos/rádio. Cada sala tem 3 tipos de interação, com brilho sutil e prompt ao chegar perto.
3. **Ler:** texto curto (2–4 frases). Abrir um arquivo ou diálogo **congela o perigo**. Hanzi puro primeiro; tocar numa palavra abre mini-inspetor (fonética, tradução, áudio) e **reduz apenas o Rank final** (sem punir bateria nem vida).
4. **Recompensar:** destranca porta, transição de porta, próxima sala. No fim: Rank S/A/B/C, moedas/XP, conquista e lista das palavras usadas (com atalho para `/vocabulario` e `/revisar`).

## Etapa 3: Esqueleto modular (3 atos + Mistério obrigatório)

Todo episódio precisa de uma **Pergunta Central de Mistério** ligada à história (nunca só "ache a chave e saia"):
- **Ato 1, Orientação (Sala 1 segura):** 1 bilhete claro com o objetivo, a pergunta do mistério e a 1ª pista.
- **Ato 2, Cruzamento:** cruzar bilhete + sinal no ambiente, rádio ou diálogo para achar objetos-chave sob tensão.
- **Ato 3, Clímax e Revelação:** última tranca linguística sob pressão, revelação principal do mistério, fuga e tela de resultado (+ 1 Arquivo Secreto opcional fora da rota).

**Objetivo final = fixo na estrutura, modular no tema** (`goal.type`): `escape` (abrir a saída), `restore-power`, `retrieve-item`, `follow-instructions` (rádio/telefone), `solve-mystery`. A história decide a roupagem.

## Etapa 4: Mecânicas core (kit da engine)

1. **Exploração em câmeras fixas + lanterna** (bateria = barra de tensão).
2. **Leitura diegética + inspetor tático** (custa bateria ou rank).
3. **Inventário clássico** (4–6 slots, objeto → uso no cenário).
4. **Trancas linguísticas**, 3 tipos reutilizáveis: `choose-door` (placas + pista), `glyph-panel` (digitar caracteres/juntar radicais via `CHARACTER_DICTIONARY`), `sequence` (ordem descrita num relato).
5. **Rádio / Diálogo / Áudio híbrido:** Web Audio procedural como fallback + assets CC0 opcionais + vozes via `msedge-tts`; pausa automática do BGM global do WenDu.
6. **Combate estilo RE1 + Esconderijos em 1ª pessoa** (só em `survival`): ver abaixo.

### Combate RE1, Balanceamento e Esconderijos
- **Lock-on automático** ao segurar mirar (`±45°`, `8 m`). Nunca mira manual.
- **2+ arquétipos padronizados na biblioteca anos 90:** `infected_walker` (`60 HP`, lento), `crawler` (`35 HP`, rápido), `robot_stalker` (`85 HP`, resistente) e `alien_lurker` (`50 HP`, ágil), com variação via `tint` e IA `idle → chase → searching → attack → staggered → dead`.
- **Balanceamento automático:** `1–3` inimigos em episódios curtos `survival` (`6–12` em capítulos longos); munição entre **`1.3×` e `1.6×` os tiros perfeitos** (`20` dano/tiro), ajustada pelo **`difficultyTier` adaptativo (`1..5`)** salvo no perfil do jogador.
- **Esconderijos (`hidingSpot`):** armários/cabines permitem se esconder em **1ª pessoa** (lanterna apaga). Se entrou fora da linha de visão, a IA procura por `5 s` e recua `≥ 4 m`; se foi visto entrando, o inimigo puxa para fora.
- **Tela de morte (`saveMode: "none"`):** escolha entre *"Tentar sala novamente"* (+1 morte no Rank) ou *"Reiniciar episódio"*.

## Etapa 5: Dados do episódio

Um único arquivo de dados por episódio em `src/data/minigames/<slug>.ts`, com `schemaVersion` e `episodeVersion` para retrocompatibilidade (mudanças sempre aditivas + `migrateEpisode`/`migrateSave`). Estrutura mínima:

```ts
interface MinigameEpisode {
  schemaVersion: number; episodeVersion: number;
  id: string; storySlug: string; language: string; level: number;
  format: "survival" | "escape" | "mystery";
  mysteryQuestion: string;
  goal: { type: string; descriptionKey: string };
  saveMode: "none" | "save-room";   // ver Etapa 7
  startRoomId: string;
  rooms: Room[];                    // RoomGraph
  items: ItemDef[];
  documents: DocumentDef[];         // bilhetes/arquivos (texto + tokens)
  radios: RadioDef[];               // áudio + transcrição
  dialogues?: DialogueDef[];        // conversas com escolhas (ver dialogues.md)
  puzzles: PuzzleDef[];
  enemies: EnemyDef[];
  rewards: { coins: number; achievementId?: string };
}
interface Room {
  id: string; theme: string;
  environment?: "indoor" | "outdoor"; // padrão "indoor" (sem teto + céu/neblina quando "outdoor")
  weather?: "none" | "rain" | "fog";
  size: { w: number; d: number; h: number };
  walls: Box[]; props: Prop[];       // props = colisão + visual (+ hidingSpot opcional)
  doors: { id: string; to: string; lockedBy?: string; at: Vec3 }[];
  cameras: { id: string; pos: Vec3; target: Vec3; fov: number; zone: Rect }[];
  lighting: { ambient: number; fogDensity: number };
}
```

Referências oficiais (leia antes de projetar ou codar):
- [references/level-design.md](references/level-design.md): métricas (`1u = 1m`), câmeras fixas, posicionamento de itens, ritmo e `?debug=1`.
- [references/ps1-rendering.md](references/ps1-rendering.md): viewport PS1, 3 faixas de textura (`64×64` sem texto, `256×128/256` com caracteres), iluminação e modelos low-poly/`.glb`.
- [references/save-game.md](references/save-game.md): `GameSaveState`, `MinigameCompletion`, `PlayerMinigameProfile`, migração/retrocompatibilidade e Neon + `localStorage`.
- [references/game-loop.md](references/game-loop.md): 3 atos + mistério, `GamePhase`, combate RE1 + balanceamento + `difficultyTier`, esconderijos em 1ª pessoa, `LanguageAdapter`, áudio híbrido e controles PC/Mobile/Xbox/PS5.
- [references/dialogues.md](references/dialogues.md): `DialogueDef`, escolhas por compreensão e validação sem beco sem saída.
- [references/puzzles-and-backtracking.md](references/puzzles-and-backtracking.md): arquétipos de puzzles estilo RE1/RE2 no idioma + reaproveitamento/evolução de salas já visitadas (atalhos, `requireFlag` e Cenário A/B).
- [assets/ps1-texture-sample.png](assets/ps1-texture-sample.png): exemplo de textura-alvo.

## Etapa 6: Regras de level design

- **Câmeras:** cada sala dividida em zonas; câmera em canto alto (`y ≈ 2.4–2.8 m`), fora da parede, apontando ao centro da zona. Ao cortar de câmera, a direção do movimento se mantém até o jogador soltar a tecla.
- **Cobertura:** todo ponto caminhável pertence a ≥1 zona de câmera. Cada item/porta/documento interativo é visível (raycast sem obstrução) pela câmera da sua zona.
- **Telegrafia:** todo coletável tem brilho + prompt. Sem caça ao pixel.
- **Regra dos 15 s:** nunca ~15 s andando sem placa, som, item, bilhete ou ameaça.
- **Backtracking curto:** em episódios curtos, nunca mais de 2 salas entre pegar e usar.
- **Controles:** movimento relativo à câmera com continuidade no corte por padrão (+ opção de Tank Controls), suporte completo a **PC (teclado/mouse), Mobile (touch) e Gamepads Xbox/PS5** com detecção automática de ícones e vibração sutil.

## Etapa 7: Save game

- Episódio curto (5–10 min): `saveMode: "none"`. Não salva nada durante a partida; ao terminar, grava só conclusão, rank e recompensas.
- Capítulo longo: `saveMode: "save-room"`. Um objeto `GameSaveState` (idioma-agnóstico) vai para o banco (Neon, via API em `src/app/api/`), com fallback em `localStorage` para visitantes. Conteúdo: `episodeId`, `language`, `savedAt`, `player` (sala, posição, yaw, hp, ammo, battery), `inventory`, `worldFlags` (itens coletados, portas abertas, puzzles resolvidos, inimigos derrotados, arquivos lidos, `customVars`) e `stats`. Ao carregar, restaure a sala e remova do cenário o que os flags marcam como feito.

## Etapa 8: Pipeline Visual 2.5D Pré-Renderizado RE2 (Blockout → Backdrops + `.glb`)

Em vez de depender de cubos procedurais como arte final, a engine opera no padrão **Resident Evil 2 / RE1 Remake (2.5D Pré-Renderizado)**:

- **Fase A — Blockout Funcional (0 cotas de IA):** construa as salas (`size`, `props`, `doors`, `signs`, `cameras`) em `src/data/minigames/<slug>.ts`. Toda câmera sem `backdropUrl` renderiza automaticamente o blockout 3D com texturas base por tema, permitindo validar 100% do gameplay, leitura e `check-minigame.mjs` antes de gerar arte.
- **Fase B — Cenários Pré-Renderizados (`create-re2-backdrop`, 1 câmera por vez):** use o painel **ESTÚDIO RE2 2.5D** em `/jogos/<slug>?debug=1` (`📸 Baixar Guia PNG`, `📋 Copiar Prompt RE2`, `Wireframe Colisão: ON`) e siga a skill **`create-re2-backdrop`** para gerar `backdropUrl` (e `backdropAltUrl` opcional para trovões/luzes piscando) em `public/backdrops/<slug>/`. Quando `backdropUrl` está presente, paredes/pisos/props viram **Depth Proxies invisíveis** (`colorWrite: false`, `depthWrite: true`) para oclusão automática + piso `ShadowMaterial` para sombra real dos pés.
- **Fase C — Placas em Mandarim & Entidades 3D (`create-ps1-assets`):**
  - Nunca deixe IA escrever Hanzi no fundo pré-renderizado; textos no mundo usam `RoomSign` (`256×128` com fonte escolar `LXGW WenKai` nítida) e modais `.wendu-reading-card`.
  - Protagonista, inimigos e itens-chave são modelos `.glb` reais governados pela skill **`create-ps1-assets`** e catalogados em `public/models/minigames/CATALOG.md`.
- **Transição Clássica de Porta RE2:** toda travessia de `RoomDoor` dispara a sequência 3D da porta abrindo na escuridão antes de carregar a próxima sala.

## Etapa 9: Validação (obrigatória)

Crie/rode `scripts/check-minigame.mjs <slug>` (em PowerShell, chame com `node` direto). Ele precisa provar:

1. **Alcançabilidade:** a partir de `startRoomId`, chaves, pistas, munição e saída são alcançáveis na ordem certa (simulação do grafo de salas e dos `lockedBy`).
2. **Geometria:** nada nasce dentro de parede, fora da sala ou sobreposto.
3. **Câmeras:** 100% do piso caminhável coberto; itens interativos visíveis por raycast.
4. **Linguagem:** todo token de bilhete/placa/puzzle existe no adaptador do idioma e no nível declarado.
5. **Munição/vida:** suficiente para concluir, ou rota de fuga existente.
6. **Puzzles:** cada puzzle tem solução única derivável das pistas disponíveis **antes** dele.

Depois, QA visual: ative `?debug=1` (zonas de câmera, cones, bounding boxes, salto entre salas/câmeras) e tire screenshot de **cada câmera** para confirmar enquadramento, iluminação e visibilidade dos itens.

## Etapa 10: Entrega

- Episódio registrado no catálogo `/jogos`, jogável em tela cheia em `/jogos/[slug]` (`100dvh`, sem Header/Footer) e com card discreto na página da história `/stories/[slug]`.
- Recompensa ligada a `lib/rewards` e conquista em `data/badges.ts`.
- Tela final com Rank `S/A/B/C`, atualização do `PlayerMinigameProfile`, lista de palavras usadas e atalho para `/vocabulario` e `/revisar`.
- Resumo ao usuário: o que foi criado, resultados do `check-minigame`, o que não foi testado (ex.: controle físico/mobile real).

## Checklist final

- [ ] História tem encaixe e pergunta central de mistério (`design.md` registrado)
- [ ] Gameloop, 3 atos e balanceamento de inimigos/munição preenchidos
- [ ] Vocabulário só do nível/história (bilhetes, placas, rádios e diálogos)
- [ ] `check-minigame` passa sem erros (zero soft-lock, câmeras, raycast, diálogos e munição)
- [ ] Screenshot de cada câmera revisado via `?debug=1`
- [ ] `saveMode`, `schemaVersion` e `episodeVersion` coerentes
- [ ] Concluível sem matar todos os inimigos (esquiva ou esconderijos)
- [ ] Funciona em PC, Mobile (touch) e Gamepad Xbox/PS5

