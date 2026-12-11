# Diálogos Interativos: Grafo de Falas, Escolhas e Validação

Este guia define como adicionar conversas entre personagens (via telefone, interfone, rádio ou NPCs 3D) nos minijogos do WenDu sem quebrar o ritmo nem a coerência linguística.

---

## 1. Formatos por Escopo

- **Episódios curtos (5–10 min):** priorize **diálogo por interfone, telefone ou rádio** (custo zero de modelo 3D de NPC, altíssima tensão e foco total na compreensão auditiva + escrita).
- **Capítulos longos (25–60 min):** além de rádio/telefone, suporta **NPCs 3D** em salas seguras ou encontros curtos usando o mesmo sistema de bonecos articulados low-poly de `ps1-rendering.md`.

---

## 2. Schema (`DialogueDef` — Agnóstico de Idioma)

```ts
export interface DialogueChoice {
  id: string;
  text: string;                   // resposta no idioma ativo (tokens clicáveis)
  nextNodeId: string | null;      // null encerra o diálogo
  requiresFlag?: string;          // só aparece se flag estiver ativa
  setsFlag?: string;              // grava em worldFlags.dialogueFlags
  grantsItemId?: string;          // ex: NPC entrega chave ou munição
  wrongAnswerPenalty?: {
    sound?: "static" | "knock" | "alarm";
    batteryLoss?: number;         // opcional, leve (ex: 5%)
  };
}

export interface DialogueNode {
  id: string;
  speakerId: string;              // "player" ou id do NPC
  speakerName: string;            // ex: "Vigia do 6º Andar"
  portraitStyle?: "radio" | "silhouette" | "none";
  text: string;                   // 1 a 2 frases curtas no nível do episódio
  audioUrl?: string;              // gerado via msedge-tts
  nextNodeId?: string | null;     // usado quando não há choices
  setsFlag?: string;
  choices?: DialogueChoice[];     // máximo 2–3 escolhas por nó
}

export interface DialogueDef {
  id: string;
  trigger: "interact" | "room_enter" | "flag";
  triggerTargetId?: string;       // propId, npcId ou roomId
  once?: boolean;                 // default true
  startNodeId: string;
  nodes: DialogueNode[];
}
```

---

## 3. Apresentação e UX (Alinhada ao `PRODUCT.md`)

1. **Perigo congelado:** entrar em diálogo muda a fase para `GamePhase = "dialogue"`, congelando inimigos e consumo de bateria.
2. **Caixa inferior estilo RE1 (sem modal bloqueante):**
   - Nome do falante + retrato minimalista opcional (ícone de rádio/silhueta PS1) + texto em fonte legível do WenDu (`App / Escola / Livro`).
   - Áudio da fala toca automaticamente com botão de repetir (`R` / `X` / `□`).
3. **Inspetor lateral/bottom sheet:** clicar em qualquer palavra da fala ou das opções de resposta abre o mini-inspetor (fonética, tradução em PT-BR e áudio). Como nos bilhetes, **não pune bateria nem HP** — soma apenas `+1` em `stats.hintsUsed` (impactando só o Rank).
4. **Controles:** navegável 100% por Teclado (`↑/↓` + `Enter`), Mouse/Toque e Gamepad Xbox/PS5 (`D-Pad` + `A/✕`).

---

## 4. Diálogo como Mecânica Real (Não Enfeite)

- **Compreensão aplicada:** o NPC fala algo em Mandarim (ex: *"A chave da saída está atrás do balcão, não abra a porta vermelha"*) e pergunta ou reage à sua escolha em Mandarim.
- **Pista exclusiva:** o diálogo pode revelar uma informação que não está em nenhum bilhete e ativar uma flag (`setsFlag`) que libera uma interação ou pista no mapa.
- **Ramificação rasa:** no máximo **2 a 3 escolhas por nó** e **3 a 6 nós por conversa** nos episódios curtos — mantendo o ritmo ágil.
- **Sem beco sem saída:** mesmo que o jogador escolha uma resposta errada (levando um susto ou fazendo o NPC desconfiar), o episódio **sempre** permanece concluível (ex: o jogador pode tentar falar novamente ou existe caminho alternativo).

---

## 5. Regras Linguísticas e Validação (`check-minigame.mjs`)

- **Vocabulário e naturalidade:** todas as falas e escolhas usam o léxico da história e o nível (HSK) do episódio. Para diálogos em Mandarim, evitar *translationese* (aplicar os mesmos critérios de naturalidade de `create-story`).
- **Persistência:** em capítulos longos (`saveMode: "save-room"`), nós vistos e escolhas ficam em `worldFlags.dialogueFlags`.
- **Checagens obrigatórias no `check-minigame.mjs`:**
  1. `startNodeId` e todos os `nextNodeId` existem no array `nodes`.
  2. Nenhum nó é órfão/inalcançável.
  3. Toda `requiresFlag` pode ser ativada em um ponto alcançável **antes** do diálogo.
  4. Todo caminho até `null` preserva a alcançabilidade do `goal` final (zero soft-lock).
  5. 100% dos tokens das falas e escolhas existem no `LanguageAdapter` do episódio.

