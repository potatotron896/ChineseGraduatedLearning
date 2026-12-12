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

## Fluxo de Criação: Geometria Composta + Texturas PS1 (360°)

No PS1 (Silent Hill, RE2, MGS1), os props funcionam de qualquer ângulo da câmera porque combinam **silhueta 3D composta (40–250 triângulos)** com **texturas 64×64 / 128×128 envelhecidas e Vertex Color AO**.

> **Regra anti-adesivo (proibido):** **NUNCA** cole um `PlaneGeometry` com sprite/foto 2D (ou fundo cinza/preto) na frente de um cubo ou cilindro genérico. Isso destrói o modelo em qualquer ângulo que não seja frontal.

1. **Geometria Composta e Curvas Low-Poly (`40–250` tris):**
   - **Objetos torneados / curvos** (luminárias, hidrantes, extintores, cilindros, tambores, postes): use **`LatheGeometry`** (`8–10` segmentos) com perfil real (base escalonada, haste, ombro, cúpula) em vez de cilindro único.
   - **Objetos compostos** (carros, bancos de parque, macas, máquinas de escrever, estantes, barricadas): modele as peças separadas com **vãos reais** (rodas, capô/para-brisa chanfrados, ripas com espaço entre si, prateleiras vazadas com livros tortos).
   - **Móveis fechados** (armários, cofres, arquivos, CRTs, máquinas de venda): use recuo de `2–3 cm` para portas/gavetas/telas + apêndices finos (maçanetas, dobradiças, antenas, cabos).
2. **Texturas em 360° (CC0 + Procedurais 5-bit):**
   - Use as texturas CC0 de `public/models/minigames/textures/cc0/` (`dark_wood`, `rusty_metal`, `concrete_wall`, `brick_wall`, `cardboard`, `dirty_plaster`, `floor_tiles`) tingidas por peça, combinadas com **texturas procedurais 5-bit** (`NearestFilter`, sem mipmaps, dithering Bayer/RGB555) para detalhes específicos (telas CRT, listras de barricada, madeira/latão).
   - **Quando usar foto/textura IA:** apenas em **superfícies planas embutidas dentro de um recesso** (ex.: frente da `vending_machine`, tela de monitor) com UV ajustada exatamente aos limites do painel — **nunca** com fundo solto. Para grades ou detalhes vazados, use geometria real ou canal alpha (`alphaTest: 0.5`).
   - Se usar Blender, faça **UV Unwrap / Project from View** diretamente nas faces da malha 3D, descartando qualquer fundo.
3. **AO automático nos vértices:**
   - Aplique gradiente de *Vertex Color* escurecendo a base (`y ≈ 0`), junções e o underside de tampos/prateleiras.
4. **Material sem PBR moderno:**
   - Filtragem travada em **`Closest` / `NearestFilter`** (sem *bilinear blur* e sem mipmaps).
   - **Sem Normal Map** e com **Roughness alto** (`0.85–0.98`, quase fosco).

### Caminho A — Via Blender MCP ou Blender CLI (`blender --background --python`)
1. **Modelagem limpa:** silhueta composta (`40–250` tris para props simples; `150–350` tris para veículos/hero props) com `8–10` segmentos em cilindros/curvas e proporções reais. Evite preto puro (`#000`) em latarias/metais; use cinza-chumbo (`#242830`) para manter leitura das curvas e caixas de roda após o bake.
2. **Texturas & UV Atlas retangular (sem `Smart UV Project`):** projete as faces por vista ortográfica (`Project from View`, descartando 100% do fundo) e empacote o atlas de bake manualmente em **ilhas retangulares alinhadas aos eixos** ocupando 85–95% do canvas `128×128` ou `256×256` (nunca deixe o `Smart UV Project` girar ou espremer portas/letreiros em tiras finas).
3. **Bake AO + Downgrade PS1:** faça o bake `COMBINED` (luz suave + Ambient Occlusion no chão) no Cycles e passe a textura por `python scripts/ps1-texture-downgrade.py` (RGB555 + dither Bayer 4×4 + UnsharpMask).
4. **Material:** único material compartilhado com filtragem **`Closest`**, sem Normal Map e `Roughness ≈ 0.85–0.92`.
5. **Rigging (se personagem):** *Armature* humana com *Weight Paint* suave + `weapon_socket` na mão direita + Actions do contrato.
6. **Exportação:** exportar `.glb` com texturas embutidas em `public/models/minigames/` (ou `props/`).
7. **Fluxo econômico (baixo consumo de cota):** priorize as texturas CC0 de `textures/cc0/` ou gere **no máximo 1 foto ortográfica** por *hero prop* (como viatura/máquina), reutilizando o script Blender de projeção + bake + downgrade.

### Caminho B — Via Script Procedural (`scripts/build-minigame-glbs.mjs` / `src/lib/minigames/ps1-models.ts`)
1. Criar um **builder 3D dedicado por prop** (usando `LatheGeometry` para perfis torneados, peças compostas para móveis/veículos/aparelhos, recuos de `2–3 cm`, pivô `y = 0` e `applyVertexAO`).
2. Aplicar texturas CC0 e/ou texturas procedurais `64×64` / `128×128` com quantização 5-bit (`NearestFilter`).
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
