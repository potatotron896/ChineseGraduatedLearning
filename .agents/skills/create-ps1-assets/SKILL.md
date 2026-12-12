---
name: create-ps1-assets
description: Protocolo para projetar, modelar, texturizar, animar e validar props (individuais ou em Prop Kits / Texture Atlas de 1 a 16 itens), personagens e modelos .glb no estilo PS1 / Metal Gear Solid / Resident Evil 2 para o WenDu (文读). Cobre as 6 técnicas de realismo low-poly (texturas desgastadas, Vertex Color / AO bakeado, proporções reais, paleta anos 90, silhuetas sem blocos maciços e assimetria), contrato técnico da engine (pivô, weapon_socket, clipes de animação, orçamento de triângulos), fluxo via Blender MCP ou script procedural e inspeção obrigatória em /jogos/inspetor. Use sempre que o usuário pedir para criar, melhorar ou converter props, prop kits, móveis, árvores, armas, inimigos ou personagens 3D/.glb.
---

# Skill: Criação de Props e Modelos PS1 (`create-ps1-assets`)

Use esta skill para criar ou refinar **props, móveis, armas, árvores, personagens e monstros** em `.glb` (via **Blender MCP** ou **gerador procedural**) para os minijogos 3D do WenDu.

> **Regra anti-duplicação (obrigatória):** Antes de modelar ou gerar qualquer prop/kit, leia [public/models/minigames/CATALOG.md](file:///c:/Users/Marlo/OneDrive/Documentos/Git/ChineseGraduatedLearning/public/models/minigames/CATALOG.md) para ver o que já existe no repositório. Nunca recrie props já catalogados (a menos que seja pedido um refinamento explícito); priorize sempre **props inéditos** a cada rodada.

---

## As 6 Regras de Ouro do Realismo Low-Poly (Estilo MGS1 / RE2 / Silent Hill)

1. **Nunca use blocos maciços para móveis:** mesas, estantes, cadeiras e balcões têm **vãos reais**, pernas finas, tampos separados, gavetas recuadas e traseira afunilada (ex.: monitor CRT afunila atrás). A colisão continua sendo a AABB simples (`RoomProp.size`), mas o visual nunca é um paralelepípedo sólido.
2. **Texturas fotográficas / envelhecidas (`64×64` ou `128×128`), nunca cor chapada:** aplique granulação, veios de madeira, aço escovado, ferrugem, arranhões, dobras de tecido e sujeira nas bordas/base. Sempre com `NearestFilter`, sem mipmaps e quantização 5-bit (`Math.floor(v / 16) * 16`).
3. **Luz e sombra "assadas" (Vertex Colors / Baked AO):** pinte oclusão de ambiente (AO) direto nos vértices ou na textura — mais escuro embaixo de tampos, dentro de prateleiras, nas dobras da roupa e na base que encosta no chão.
4. **Proporções reais (não cartunescas):**
   - Personagens humanos: cabeça ≈ `1/7.5` da altura total (`1.72 m`), ombros mais largos que o quadril, articulações contínuas (sem vãos entre ombro/braço/joelho).
   - Móveis em escala real (`1u = 1m`): mesa `h ≈ 0.78–0.85 m`, cadeira assento `h ≈ 0.45 m`, porta `h ≈ 2.2 m`.
5. **Paleta anos 90 dessaturada + acentos funcionais:** tons terrosos, cinza-aço, azul petróleo, bege encardido e verde-musgo. Reserve cores vivas apenas para pontos funcionais (LED verde/vermelho, tela CRT fosforescente, sangue escuro, luz de saída).
6. **Assimetria e "bagunça controlada":** livros levemente inclinados na estante, cadeira girada alguns graus na frente da mesa, papéis deslocados, galhos assimétricos.

---

## Contrato Técnico da Engine WenDu

Todo `.glb` em `public/models/minigames/` deve obedecer:

### Coordenadas e Escala
- **Unidade:** `1u = 1m`.
- **Frente:** eixo `+Z` (rosto, frente do móvel, cano da arma).
- **Pivô:** `y = 0` exatamente na base/sola dos pés (`box.min.y === 0`).
- **Centralização:** `X = 0`, `Z = 0` no centro da pegada no chão.

### Orçamento de Performance
- **Personagens / Inimigos:** `600 – 2.000` triângulos (`128×128` para rosto/uniforme).
- **Props compostos:** `100 – 500` triângulos (`64×64` ou `128×128`).
- **Armas / Itens:** `40 – 200` triângulos.
- **Materiais:** compartilhar materiais sempre que possível para manter draw calls baixos (`≤ 60` por sala).

### Personagens: `weapon_socket` e Clipes de Animação
- **`weapon_socket`:** nó filho da mão direita. Como as armas têm o cano ao longo de `+Z` local, o socket deve estar orientado para que na pose `idle` o cano aponte para baixo/frente e nas poses `aim_*` aponte reto para **`+Z`**.
- **Clipes obrigatórios (protagonista):**
  - `idle`, `walk`
  - `aim`, `aim_pistol` (duas mãos no punho)
  - `idle_shotgun`, `walk_shotgun`, `aim_shotgun` (duas mãos: mão direita na coronha/gatilho, mão esquerda apoiando a telha à frente)
  - `aim_knife` (guarda curta)
  - `stagger`, `death` (`LoopOnce` + `clampWhenFinished`)
- **Clipes obrigatórios (inimigos):** `idle`, `walk`, `aim` (ataque), `stagger`, `death`.

---

## Fluxo de Criação: Photo-Texturing PS1 (Regra dos 80%)

No PS1 (Silent Hill, RE, MGS1), **80% do realismo vem da foto esmagada em baixa resolução com luz/sujeira assadas**, não de malha complexa. Por isso, **prefira geometria simples (20–200 triângulos para props) + photo-texturing** em vez de tentar esculpir microdetalhes na topologia:

1. **Fonte da imagem (sem perspectiva):**
   - Usar foto real frontal ou gerar imagem pedindo **`orthographic front view, flat lighting, seamless/isolated texture`** (ex.: madeira velha, aço escovado, frente de rádio antigo, monitor CRT, rótulo de remédio, caixa de papelão).
2. **O "Downgrade" PS1 (`scripts/ps1-texture-downgrade.py`):**
   - Rodar `python scripts/ps1-texture-downgrade.py <input> <output> --size <64|128|256|512> --dither 10`: aplica **UnsharpMask** antes de reduzir (para detalhes não virarem borrão), redimensiona, quantiza em **15-bit RGB555** e aplica **Bayer dithering 4×4**.
3. **Modo Prop Kit — Texture Atlas (1 a 16 props por vez):**
   - Conforme o escopo do pedido, agrupe de **1 a 16 props** temáticos em **uma única imagem / Texture Atlas** (ex.: *Kit Escritório 90s*, *Kit Delegacia*, *Kit Hospital*) para economizar geração de imagem e compartilhar **1 único material** na engine (`draw calls` mínimos):
     - **1 prop isolado (`64×64` ou `128×128`):** peça única/herói ou personagem.
     - **Kit `2×2` (2–4 props, atlas `256×256` → `128×128`/prop):** props grandes/detalhados (CRT, rádio, armário, máquina de venda).
     - **Kit `3×3` ou `4×4` (5–16 props, atlas `256×256` → `64×64`/prop ou `512×512` → `128×128`/prop):** kits completos de cenário (caixas, extintor, telefone, luminária, pastas, livros, quadros, latas). Nunca passe de **16 props** por imagem para a IA não misturar ou perder a vista ortográfica.
   - **Regras do Atlas:** peça grid explícito no prompt (`"NxN orthographic front-view sprite sheet, flat lighting, uniform solid dark gray background, generous spacing between items, no cast shadows"`) e deixe **~4–8% de margem** nas UVs de cada célula para evitar sangramento de pixel.
4. **Geometria + UV direto ao ponto:**
   - Modelar a silhueta básica (`20–200` tris para props, `600–2.000` para personagens) usando primitivas/extrusões limpas.
   - Mapear UVs com **`Project from View`** ou **Box Mapping**, ajustando as faces diretamente sobre a célula correspondente do atlas/foto (estilo Crocotile 3D / Blender anos 90).
5. **Material sem PBR moderno:**
   - Filtragem travada em **`Closest` / `NearestFilter`** (sem *bilinear blur* e sem mipmaps).
   - **Sem Normal Map** e com **Roughness alto** (`0.85–0.98`, quase fosco) — o contraste e a sombra da própria foto fazem o trabalho da luz.

### Caminho A — Via Blender MCP (Preferencial quando conectado)
1. **Gerar/obter textura frontal** e rodar o downgrade PS1 (`Sharpen` → `128×128` → `RGB555` + *Bayer dither*).
2. **Modelagem limpa:** silhueta básica (`20–200` tris para props) com `8–12` segmentos em cilindros/curvas e proporções reais.
3. **UV (`Project from View` / Box):** projetar e alinhar as faces diretamente sobre a textura frontal; opcionalmente assar **Ambient Occlusion** multiplicado na textura.
4. **Material:** `Closest` interpolation, sem Normal Map, `Roughness ≈ 0.9`.
5. **Rigging (se personagem):** *Armature* humana com *Weight Paint* suave + `weapon_socket` na mão direita + Actions do contrato.
6. **Exportação:** exportar `.glb` com texturas embutidas em `public/models/minigames/` (ou `props/`).

### Caminho B — Via Script Procedural (`scripts/build-minigame-glbs.mjs` / `src/lib/minigames/ps1-models.ts`)
1. Usar geometria limpa (evitar bloco único em móveis; usar pernas, tampos, vãos e `sculptGeometry` em curvas).
2. Aplicar texturas `64×64` ou `128×128` com sombras, costuras, quantização 5-bit e dithering.
3. Rodar `node scripts/build-minigame-glbs.mjs` para regenerar os `.glb`s.

---

## Verificação Obrigatória (`/jogos/inspetor`)

Após criar ou atualizar qualquer `.glb` ou prop:
1. Registrar ou carregar o modelo em `/jogos/inspetor` ([Ps1AssetInspector.tsx](file:///c:/Users/Marlo/OneDrive/Documentos/Git/ChineseGraduatedLearning/src/components/minigames/Ps1AssetInspector.tsx)).
2. Verificar em **Modo PS1 (270p)** e **Modo HD**:
   - Silhueta reconhecível, sem partes flutuando nem atravessando.
   - `AABB` alinhada ao pivô `y = 0`.
   - Contagem de triângulos dentro do orçamento.
   - Para personagens: testar todos os clipes (`idle`, `walk`, `aim_pistol`, `aim_shotgun`, `idle_shotgun`, `death`) com a arma correspondente encaixada no `weapon_socket`.
3. Rodar `npx tsc --noEmit` e `node scripts/check-minigame.mjs <slug>` se houve alteração em código de episódio/engine.
4. **Atualizar o catálogo:** registrar todo novo prop, Prop Kit, personagem ou Texture Atlas criado em [public/models/minigames/CATALOG.md](file:///c:/Users/Marlo/OneDrive/Documentos/Git/ChineseGraduatedLearning/public/models/minigames/CATALOG.md) (ID, arquivo `.glb`, tema e textura/atlas usado) para evitar repetições futuras.
