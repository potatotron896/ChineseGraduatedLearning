# PS1 Rendering: Visual Retrô, Texturas Procedurais e Modelos Low-Poly

Este guia define a identidade visual **PS1 / Resident Evil 1** da engine 3D no Three.js, garantindo estética autêntica, alta performance na web/mobile e **legibilidade total dos caracteres do idioma** (alinhada ao `PRODUCT.md`).

---

## 1. Resolução e Pipeline do Renderer

- **Engine:** `three` puro dentro de um Client Component (`<canvas>`), evitando conflitos de peer dependencies com React 19.
- **Resolução interna baixa (aspect 16:9):**
  - Padrão PS1 nítido: **`480 × 270`** (escala inteira limpa para 1080p/720p).
  - Modo Clássico (opcional nas configurações): **`320 × 180`**.
  - O `<canvas>` ocupa `100%` da tela com `image-rendering: pixelated` e `WebGLRenderer({ antialias: false, powerPreference: "high-performance" })`.
- **Pós-processamento leve (sem pesar no mobile):**
  - **Neblina curta (`THREE.FogExp2`):** esconde o fundo dos corredores e cria tensão imediata.
  - **Vinheta + granulado sutil em overlay CSS:** `pointer-events: none`, intensidade baixa para nunca atrapalhar leitura.
  - **Acessibilidade (`prefers-reduced-motion`):** desativa tremulação de câmera, *vertex jitter* e piscadas fortes de luz.

---

## 2. Texturas Procedurais em `<canvas>` (Regra de Legibilidade)

Todas as texturas base são geradas em memória via `THREE.CanvasTexture` e cacheadas por chave (ex: `concrete_dirty_v1`) para evitar recriação.

### Resolução por tipo de textura (Regra de Ouro)
Caracteres complexos (como Hanzi de 12–20 traços) ficam ilegíveis em `64×64`. Por isso a resolução segue **3 faixas fixas**:

| Tipo de textura | Resolução | Filtro Three.js | Uso |
|---|---|---|---|
| **Materiais sem texto** | `64 × 64` | `NearestFilter` | Concreto, azulejo, madeira, metal enferrujado, pele, roupa |
| **Detalhes médios** | `128 × 128` | `NearestFilter` | Portas com visor, armários com gavetas, manchas grandes |
| **Placas e painéis com texto** | `256 × 128` ou `256 × 256` | `NearestFilter` (ou `LinearFilter` se texto denso) | Placas de sala (`档案室`, `出口`), avisos (`危险`), botões de senha |

### Regras para texturas com caracteres
1. **Tamanho mínimo do glifo:** pelo menos **`28–36 px`** de altura por caractere na textura da placa.
2. **Contraste alto (`≥ 7:1`):** fundo escuro/sólido com texto claro (ou placa branca encardida com tinta preta/vermelha escura), mantendo a sujeira/ruído apenas nas bordas — nunca sobre os traços do caractere.
3. **Quantização PS1 (5-bit):** aplicar quantização de cor (`Math.floor(v / 16) * 16`) no fundo/ruído para manter a cara de PS1 sem destruir o contorno do texto.
4. **Close-up em DOM ao interagir:** a textura 3D serve para imersão e leitura no ambiente; ao apertar **Interagir** numa placa ou bilhete, o texto sempre abre no **leitor HTML/DOM** com as fontes reais do WenDu (`App / Escola / Livro`) e o mini-inspetor de palavras.

Referência visual de textura procedural: [../assets/ps1-texture-sample.png](../assets/ps1-texture-sample.png).

---

## 3. Iluminação e Atmosfera

- **Luz ambiente baixa:** `THREE.AmbientLight` fraca (`intensity: 0.18 – 0.30`) com tom frio/esverdeado (terror) ou quente/âmbar (mistério).
- **Lanterna do jogador:** `THREE.SpotLight` presa ao tronco do jogador (`y = 1.35 m`), cone `~32°`, alcance `10 m`.
  - Quando a bateria cai abaixo de `15%`, a lanterna pisca levemente.
  - Em `0%`, entra **luz de emergência mínima** (alcance `2.5 m`) para o jogador nunca ficar em tela 100% preta sem saída.
- **Luzes de cena:** no máximo `2 a 3` `PointLight` por sala (lâmpada de corredor, luz vermelha de saída, abajur de Save Room) para manter 60 fps no celular.

---

## 4. Ambientação Anos 90, Realismo Low-Poly e Props Compostos

Todos os episódios compartilham a **estética dos anos 90**: monitores CRT afunilados, teclados bege, rádios analógicos, telefones com fio, luminárias de mesa, lambris de madeira e iluminação fluorescente. Isso unifica a biblioteca de assets e justifica naturalmente a leitura de placas e papéis físicos.

### Técnicas de Realismo Leve (Estilo MGS1 / RE2 / Silent Hill)
Para criar cenários densos e realistas mantendo `≤ 8.000` triângulos e `≤ 60` draw calls por sala:
- **Photo-Texturing PS1 (`64×64` / `128×128` / `256×256`):** 80% do realismo vem da textura, não da malha. Use fotos reais (ou imagens geradas em *orthographic front view, flat lighting*) com **Sharpen → Resize → Quantização 15-bit RGB555 + Dithering Bayer sutil**, aplicadas em malhas simples com `Closest`/`NearestFilter`, **sem Normal Map** e com **Roughness alto**.
- **Texturas arquitetônicas ricas:** paredes com lambris inferiores, frisos divisórios, umidade perto do rodapé e rejunte/desgaste; pisos com ladrilho/madeira e tapete/brasão central em salas amplas.
- **Sombras de contato & Ambient Occlusion (AO):** usar *Vertex Colors* ou planos de sombra de contato embaixo dos móveis (`2` triângulos) e escurecimento nos cantos/rodapés para que nenhum objeto pareça "flutuando".
- **Props sem blocos maciços:** a colisão continua sendo a AABB única do `RoomProp`, mas o visual deve ter **vãos reais** (pernas de mesa, prateleiras abertas, cadeiras encaixadas, pilares com base/fuste octogonal/capitel, geradores com tanque cilíndrico). Para props e personagens detalhados, siga a skill **`create-ps1-assets`**.
- **Wall Dressing & Assimetria:** preencher trechos livres de parede/chão por tema (`police_station`, `hospital`, `bookstore`, `old_apartment`) com quadros emoldurados, extintores, canos, dutos, papéis espalhados e manchas.
- **Exterior visível pelas janelas (`weather: "rain"`):** abrir recorte real na parede da janela com moldura, travessas, vidro translúcido e **diorama externo noturno** (árvores `dead_tree.glb`, silhuetas de prédios com janelas acesas, poste de rua e chuva).
- **Salas 100% externas (`environment: "outdoor"`):** omitir o teto e as paredes fechadas; igualar a cor de `scene.background` à cor do `FogExp2` noturno (azul-petróleo/preto) para o horizonte sumir na neblina, e cercar o perímetro com fachadas, grades, postes de luz, carros/lixeiras e árvores `dead_tree.glb`.

- **Props compostos (`room.props`):**
  - `desk` / `monitor_desk`: tampo fino, 4 pernas, gaveteiro, CRT afunilado, teclado, caneca, luminária e cadeira `.glb`.
  - `radio_table`: mesa aberta com rádio analógico, dial, antena e LED de status.
  - `shelf` / `cabinet`: estante aberta com 4 prateleiras e livros inclinados / armário com gavetas e puxadores.
  - `locker`, `server_rack`, `vending_machine`, `poster_board`, `crate`, `generator`, `counter`, `pillar`, `chair_fallen`.
- **Portas:** moldura + folha + maçaneta + placa opcional em cima/ao lado. Ao interagir, dispara a **transição clássica de porta** (tela preta curta `~0.8 s` + som de maçaneta/dobradiça + troca de sala).

---

## 5. Modelos Articulados, Armas, Blob Shadow e `.glb` Compartilhados

### Protagonista e Armas (`weaponSlot`)
Construídos como hierarquia de `THREE.Group` com **jaqueta/colete anos 90, cinto, mochila/coldre, rosto texturizado e *blob shadow* circular no chão**:

```text
root (posição X, Z e rotação yaw + blobShadow no chão)
 └── pelvis
      ├── torso (jaqueta/colete + mochila/cinto)
      │    ├── head (textura 64×64 com rosto pixelado + cabelo)
      │    ├── armL (ombro → antebraço)
      │    └── armR (ombro → antebraço → weaponSlot [knife | pistol | shotgun] + muzzleFlash)
      ├── legL
      └── legR
```

- **`weaponSlot` dinâmico:** ao trocar de arma (`knife`, `pistol`, `shotgun`), a engine alterna automaticamente a malha na mão direita (lâmina, pistola ou escopeta longa) e ajusta a posição do `muzzleFlash`.

### Biblioteca Compartilhada de Monstros (Anos 90)
Todos os episódios compartilham os mesmos arquétipos base (com variação visual via `tint` no `EnemyDef`):
- `infected_walker` (humanoide infectado)
- `crawler` (criatura rastejante)
- `robot_stalker` (robô/androide estilo exterminador com visor brilhante)
- `alien_lurker` (criatura alienígena esguia)

### Animações procedurais por estado
Animadas diretamente via seno/interpolação no loop de update (ou via `AnimationMixer` quando houver `.glb`):
- `idle`: respiração sutil no `torso`.
- `walk` / `run`: balanço alternado de `legL/legR` e `armL/armR` (no infectado, passo manco assimétrico + braços erguidos; no robô, marcha mecânica rígida).
- `aim`: `armR` erguido à frente alinhado ao alvo do lock-on + flash curto na ponta da arma ao atirar (`muzzleFlash`).
- `stagger`: inclinação brusca do `torso` para trás + flash branco/vermelho breve ao receber tiro.
- `death`: rotação do `root` tombando para o chão (`y ≈ 0.15 m`), permanecendo na sala enquanto `defeatedFlag` estiver ativo.

### Itens coletáveis
- Silhuetas simples e reconhecíveis (`key`, `ammo`, `shotgun_ammo`, `heal`, `battery`, `weapon`, `upgrade`, `quest`).
- Rotação lenta no eixo `Y` (exceto documentos planos sobre mesas) + halo/brilho sutil pulsante estilo PS1 para telegrafia clara.

### Suporte a `.glb` / `.gltf` Compartilhados
Todo prop, item, protagonista (`playerModelUrl`) ou inimigo (`modelUrl`) aceita modelos `.glb` em `public/models/minigames/` (ex: `/models/minigames/protagonist.glb`, `/models/minigames/robot_stalker.glb`, `/models/minigames/weapons/shotgun.glb`):
- Se o arquivo `.glb` existir (ou `modelUrl` for passado), a engine carrega via `GLTFLoader` aplicando `NearestFilter` nas texturas, normaliza a altura/pivô e usa os clipes `idle`, `walk`, `aim`, `stagger`, `death` (ou `weapon_socket` para armas).
- Se estiver ausente ou falhar ao carregar, a engine usa automaticamente o **modelo procedural melhorado** como fallback sem travar o jogo.

---

## 6. Orçamento de Performance e Ciclo de Vida

- **Budget por sala:** `≤ 8.000` triângulos e `≤ 60` draw calls.
- **Troca de sala limpa:** ao sair de uma sala, a engine remove os meshes da cena e chama `.dispose()` apenas nas geometrias/materiais exclusivos daquela sala (mantendo texturas cacheadas em memória).
- **Desmontagem da rota:** ao sair de `/jogos/[slug]`, chama `renderer.dispose()` e libera todos os listeners de teclado, touch, gamepad e Web Audio.

