---
name: create-re2-backdrop
description: Protocolo artesanal para criar, gerar, calibrar e validar cenários pré-renderizados 2.5D estilo Resident Evil 2 (1998) / Resident Evil 1 Remake para as câmeras fixas dos minijogos do WenDu (文读). Trabalha 1 câmera por vez (respeitando cotas de IA), usando o Guia PNG de Blockout 3D (?debug=1), Depth Proxies invisíveis (colorWrite: false), Shadow Catcher, variantes de iluminação (backdropAltUrl) e calibração por Wireframe de Colisão. Use sempre que o usuário pedir para criar, gerar, melhorar ou calibrar o cenário/fundo pré-renderizado de uma sala ou câmera.
---

# Skill: Cenários Pré-Renderizados 2.5D Estilo RE2 (`create-re2-backdrop`)

Use esta skill para produzir **1 câmera pré-renderizada por vez** com qualidade de estúdio (*Resident Evil 2* / *RE1 Remake*), sem pressa e com **zero desperdício de cota de IA**.

## Princípios inegociáveis

1. **Uma câmera por vez, com perfeição artesanal.** Nunca gere 10 imagens em lote no chute. Feche e valide `1 câmera` (ou `1 sala` de `2 câmeras`) até o personagem `.glb` parecer fisicamente dentro da fotografia.
2. **Blockout-First (Perspectiva travada no 3D).** A imagem pré-renderizada deve obedecer ao horizonte, chão, paredes, portas e móveis principais (`RoomProp`) da `CameraDef`. Assim, os **Depth Proxies invisíveis** (`colorWrite: false`, `depthWrite: true`) recortam o personagem automaticamente quando ele passa atrás de mesas, balcões e colunas.
3. **PROIBIDO texto/Hanzi gerado por IA no fundo.** A IA nunca deve tentar escrever caracteres chineses ou letreiros na imagem (fica borrado e ilegível). Peça placas em branco/desgastadas no fundo; o texto real em Mandarim é renderizado com nitidez cirúrgica pela engine (`RoomSign` com fonte escolar `LXGW WenKai`).
4. **Zero pessoas ou monstros desenhados no fundo.** Protagonista, NPCs vivos, inimigos e itens coletáveis são sempre entidades 3D reais em runtime.
5. **Integração de luz e sombra do personagem.** Toda câmera com `backdropUrl` deve ajustar `ambientCharacterTint` e `characterLightDir` para que a cor do boneco 3D e a sombra projetada no `ShadowMaterial` do piso batam com a iluminação da arte.
6. **Chiaroscuro obrigatório (Equilíbrio 45–60% Sombra / Luz Focada).** **NUNCA** gere salas uniformemente iluminadas ("evenly lit"). Entre **45% e 60% do quadro** deve estar em penumbra ou sombra profunda (cantos das paredes, teto, corredores distantes e embaixo dos móveis), contrastando com **1 a 2 focos de luz localizados** (ex.: abajur quente sobre a mesa, tubo fluorescente fraco ou arandela na parede) que guiam o olhar do jogador sem cegar o ambiente.

---

## Passo a Passo por Câmera (`1 câmera = 1 ciclo completo`)

### Etapa 1: Compor o Ângulo Cinematográfico no Estúdio (`?debug=1`)
1. Abra `/jogos/<slug>?debug=1` no navegador.
2. No painel **ESTÚDIO RE2 2.5D**, selecione a sala (`roomId`) e trave a câmera alvo (`camId`).
3. Verifique as regras de ouro de composição RE2:
   - **Altura e inclinação:** câmera em canto alto (`y ≈ 2.4–3.0 m`), olhando levemente para baixo ao centro da zona, mostrando claramente o plano do chão e os corredores de passagem.
   - **Profundidade:** evite câmera chapada de frente para uma parede lisa; busque diagonais que mostrem 2 paredes + profundidade.
   - **Visibilidade funcional:** portas, itens, documentos e painéis de puzzle da zona aparecem sem obstrução.
4. Clique em **`📸 Baixar Guia PNG (1280×720)`** (ou capture via subagente `browser` se estiver automatizando) para obter o arquivo `<slug>__<roomId>__<camId>__guide.png` limpo (sem bonecos, sem neblina e sem HUD).

### Etapa 2: Gerar a Arte Pré-Renderizada 16:9 (`1280×720`)
Salve os arquivos finais em:
`public/backdrops/<slug>/<roomId>__<camId>.png` (ou `.webp`)

Use o subagente `image-generator` (passando o Guia PNG de referência sempre que disponível) ou gere externamente usando o **Prompt Mestre RE2**:

```text
Pre-rendered 1998 Resident Evil 2 / Resident Evil 1 Remake survival horror background, 16:9 widescreen (1280x720).
Location: <descrição rica do ambiente: ex. modest 1990s locksmith apartment on the 6th floor / dark wet Raccoon City corridor>.
STRICT PERSPECTIVE & LAYOUT: Match the exact camera height, floor plane, wall corners, doorways, and primary furniture volumes (<lista de props>) shown in the reference blockout guide.
Visual Style & Lighting: late-90s Capcom pre-rendered CG environment (3ds Max / Mental Ray aesthetic), LOW-KEY CHIAROSCURO LIGHTING — 50% of the frame in deep, moody shadows (unlit corners, ceiling edges, far corridor depths, under furniture) contrasting with 1–2 localized pools of warm tungsten or dim cold fluorescent light (NEVER evenly lit, NO bright flat fill light), strong light falloff, baked ambient occlusion, worn wood/plaster/tile textures, subtle moisture and lived-in 1990s clutter, subtle film grain.
CRITICAL RULES: Empty room — ZERO people, ZERO characters, ZERO zombies/monsters, ZERO floating UI, ZERO readable text or Chinese characters (keep wall signboards blank/weathered metal or wood).
```

### Etapa 3: Variante de Iluminação Viva (`backdropAltUrl` — Opcional, Alto Impacto)
Para salas com **`weather: "rain"`** (relâmpagos) ou **`lighting.flickerLight: true`** (lâmpada falhando no corredor):
- Gere ou edite uma 2ª variação a partir da **mesma imagem** (`<roomId>__<camId>__alt.png`) mudando **apenas a luz** (ex.: clarão azulado de trovão entrando pela janela, ou lâmpada do teto apagada em penumbra).
- A engine alterna automaticamente entre `backdropUrl` e `backdropAltUrl` em sincronia com o trovão ou com o flicker do corredor, recriando o efeito vivo do *RE1 Remake* com custo zero de GPU.

### Etapa 4: Plugar na `CameraDef` e Casar Luz/Sombra do Boneco
No arquivo do episódio (`src/data/minigames/<slug>.ts`), preencha os campos da câmera:

```ts
{
  id: "cam-602-north",
  pos: { x: -3.5, y: 2.65, z: -3.5 },
  target: { x: 0.4, y: 0.9, z: -0.6 },
  fov: 58,
  zone: { minX: -4, maxX: 4, minZ: -4, maxZ: 0 },
  backdropUrl: "/backdrops/a-ultima-chave-do-sexto-andar/apt_602__cam-602-north.png",
  // backdropAltUrl: "/backdrops/a-ultima-chave-do-sexto-andar/apt_602__cam-602-north__alt.png",
  ambientCharacterTint: "#d8c4a8", // quente p/ abajur (Save Room), frio "#9ab4d0" p/ corredor/rua
  characterLightDir: { x: 2.2, y: 4.5, z: -2.2 }, // direção da fonte de luz principal na foto
}
```

### Etapa 5: Calibração Fina com `Wireframe Colisão: ON`
1. Com a imagem carregada em `/jogos/<slug>?debug=1`, ative **`Wireframe Colisão: ON`**.
2. Confira se as caixas ciano (`RoomProp`), verdes (`RoomDoor`) e amarelas (`savePointPos`) batem com os móveis pintados na arte:
   - Se a IA deslocou levemente uma mesa (`0.15 m`), ajuste `prop.pos` ou `prop.size` no `.ts` da sala até o wireframe abraçar o móvel da foto.
3. Caminhe com o protagonista por trás dos móveis centrais da sala para confirmar que o **Depth Proxy (`colorWrite: false`)** está ocultando as pernas dele no lugar exato e que a sombra no chão (`ShadowMaterial`) acompanha os pés.
4. Alterne **`Ver Blockout 3D: ON / OFF`** para comparar alinhamento se necessário.

### Etapa 6: Validação Automática
Rode sempre ao finalizar a câmera:
```powershell
npx tsc --noEmit
node scripts/check-minigame.mjs <slug>
```
O validador confirma que o arquivo em `backdropUrl` / `backdropAltUrl` existe em `public/`, que nenhum ajuste de caixa quebrou cobertura de câmera ou gerou soft-lock.

---

## Checklist por Câmera Concluída
- [ ] Guia PNG exportado da câmera fixa antes da geração
- [ ] Imagem `16:9` (`1280×720`) salva em `public/backdrops/<slug>/` sem personagens e sem texto borrado
- [ ] `backdropUrl`, `ambientCharacterTint` e `characterLightDir` preenchidos na `CameraDef`
- [ ] Alinhamento conferido com `Wireframe Colisão: ON` e teste de oclusão andando atrás de móveis
- [ ] `npx tsc --noEmit` e `node scripts/check-minigame.mjs <slug>` passando sem erros

