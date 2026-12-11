# Save Game, Conclusão e Retrocompatibilidade

Este guia define como o progresso de minijogos e capítulos longos é salvo, restaurado e mantido compatível conforme a engine evolui.

---

## 1. Quando existe Save (`saveMode`)

Para evitar complexidade desnecessária, o save em andamento só existe em capítulos longos:

| Modo | Uso | O que é salvo |
|---|---|---|
| `saveMode: "none"` | Episódios curtos (**5–10 min**) | **Nada durante a partida.** Só grava o resultado ao finalizar (`MinigameCompletion`: melhor Rank, recompensas, palavras decifradas). |
| `saveMode: "save-room"` | Capítulos longos (**25–60 min**) | Snapshot completo (`GameSaveState`) ao interagir com um ponto de save (mesa/diário de Save Room) + resultado ao finalizar. |

---

## 2. Schemas (Agnósticos de Idioma)

### `GameSaveState` (apenas `saveMode: "save-room"`)

```ts
export interface GameSaveState {
  saveVersion: number;        // versão do formato de save (começa em 1)
  episodeId: string;
  episodeVersion: number;     // versão do episódio quando o save foi criado
  language: string;           // "zh", "ja", "es", etc.
  savedAt: string;            // ISO timestamp

  player: {
    roomId: string;
    x: number;
    z: number;
    yaw: number;
    hp: number;
    maxHp: number;
    ammo: number;             // munição no pente/bolso
    battery: number;          // 0..100
    equippedWeaponId?: string;
  };

  inventory: Array<{ itemId: string; quantity: number }>;
  storageBox?: Array<{ itemId: string; quantity: number }>; // baú de Save Room (capítulos longos)

  worldFlags: {
    collectedItems: string[];
    unlockedDoors: string[];
    solvedPuzzles: string[];
    defeatedEnemies: string[];
    readFiles: string[];
    heardRadios: string[];
    dialogueFlags?: Record<string, string | boolean>; // pronto para o módulo de diálogos
    customVars: Record<string, string | number | boolean>;
  };

  stats: {
    elapsedSeconds: number;
    hintsUsed: number;
    shotsFired: number;
    damageTaken: number;
    saveCount: number;
  };
}
```

### `MinigameCompletion` (todos os episódios)

```ts
export interface MinigameCompletion {
  episodeId: string;
  language: string;
  bestRank: "S" | "A" | "B" | "C";
  bestTimeSeconds: number;
  fewestHints: number;
  completedCount: number;
  rewardsClaimed: boolean;    // evita farm infinito de moedas/conquista
  lastCompletedAt: string;
}
```

### `PlayerMinigameProfile` (Dificuldade Adaptativa)

```ts
export interface PlayerMinigameProfile {
  profileVersion: number;     // começa em 1
  episodesCompleted: number;
  zeroDeathStreak: number;    // episódios seguidos concluídos sem morrer
  totalDeaths: number;
  avgHintsPerEpisode: number;
  difficultyMode: "adaptive" | "easy" | "normal" | "hard";
  difficultyTier: 1 | 2 | 3 | 4 | 5; // usado quando difficultyMode === "adaptive" (padrão: 2)
  updatedAt: string;
}
```

---

## 3. Retrocompatibilidade (Engine e Episódios)

A engine vai ganhar mecânicas novas com o tempo (diálogos, novos itens, tipos de puzzle, baú). Para **nunca quebrar episódios nem saves antigos**:

1. **Mudanças sempre aditivas por padrão:** qualquer campo novo em `MinigameEpisode` ou `GameSaveState` deve ser opcional ou ter valor padrão seguro no loader (ex: `dialogueFlags ?? {}`, `storageBox ?? []`, `saveMode ?? "none"`).
2. **Versionamento explícito:**
   - `MinigameEpisode.schemaVersion` (começa em `1`)
   - `GameSaveState.saveVersion` (começa em `1`)
   - `MinigameEpisode.episodeVersion` (sobe quando o mapa/flags de um episódio mudam)
3. **Migração automática (`migrateSave` e `migrateEpisode`):**
   - Antes de iniciar o jogo, a engine passa o JSON pelo pipeline de migração sequencial (`v1 → v2 → ...`).
4. **Fallback seguro contra mapa alterado:**
   - Se o save apontar para um `roomId` que foi removido/renomeado numa atualização do episódio, a engine **não quebra**: move o jogador para `episode.startRoomId` mantendo `inventory` e `worldFlags` intactos e exibe aviso discreto (*"Mapa atualizado — você foi levado à entrada"*).
   - IDs desconhecidos em `collectedItems` ou `defeatedEnemies` são simplesmente ignorados.

---

## 4. Persistência (Neon Postgres + `localStorage`)

Seguindo o padrão de fricção zero do WenDu (`PRODUCT.md`):

- **Visitante (sem login):**
  - Save em andamento: `localStorage["wendu:minigame:save:<episodeId>"]`
  - Conclusões/Ranks: `localStorage["wendu:minigame:completions"]`
  - Perfil adaptativo: `localStorage["wendu:minigame:profile"]`
- **Usuário logado (Neon Postgres):**
  - Tabela `minigame_saves` (`user_id`, `episode_id`, `save_json JSONB`, `updated_at`, PK `(user_id, episode_id)`) — 1 slot ativo por episódio no MVP.
  - Tabela `minigame_completions` (`user_id`, `episode_id`, `best_rank`, `best_time_sec`, `fewest_hints`, `completed_count`, `rewards_claimed`, `updated_at`, PK `(user_id, episode_id)`).
  - Tabela `minigame_profiles` (`user_id PK`, `profile_json JSONB`, `updated_at`) para persistir `PlayerMinigameProfile` (`difficultyTier`, `zeroDeathStreak`, etc.).
  - Endpoints leves em `src/app/api/minigames/save/route.ts`, `src/app/api/minigames/complete/route.ts` e `src/app/api/minigames/profile/route.ts` reutilizando a autenticação de sessão já existente.
  - Ao fazer login, o `localStorage` local pode ser mesclado (mantendo o melhor Rank em `completions` e o `savedAt` mais recente em `saves`).
- **Conclusão de capítulo longo:** ao escapar, grava `MinigameCompletion` e remove (ou arquiva) o save em andamento para que o botão *"Jogar novamente"* comece limpo.

---

## 5. Restauração Determinística (`restoreWorldFromSave`)

Ao clicar em **Continuar** em `/jogos` ou `/jogos/[slug]`, a engine executa sempre na mesma ordem:

1. Roda `migrateSave(rawSave, episode)` e valida `roomId`.
2. Carrega a sala `player.roomId` e posiciona o jogador em `(x, z, yaw)` com `hp`, `ammo`, `battery` e `inventory`.
3. Aplica `worldFlags`:
   - Remove da cena itens listados em `collectedItems`.
   - Marca inimigos em `defeatedEnemies` como mortos (corpo no chão ou removidos).
   - Marca portas em `unlockedDoors` como destrancadas e puzzles em `solvedPuzzles` como resolvidos.
4. Ativa a `CameraZone` correspondente à posição `(x, z)` e retoma no estado `exploring`.
