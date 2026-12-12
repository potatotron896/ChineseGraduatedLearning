# Level Design: Métricas, Câmeras Fixas e Grafo de Salas

Este guia define as regras geométricas, de enquadramento e de ritmo para garantir que qualquer minijogo PS1 no WenDu seja **legível, jogável, sem soft-lock e divertido** no PC, mobile e controle.

---

## 1. Escala e Métricas Padrão

Toda a engine usa **`1 unidade Three.js = 1 metro`**, com eixo `Y` para cima (`y = 0` é o piso).

| Elemento | Valor padrão | Observação |
|---|---|---|
| Raio de colisão do jogador | `0.32 m` | Cilindro / AABB `0.64 × 0.64 m` |
| Altura do jogador | `1.70 m` | Olhos/lanterna em `y = 1.35 m` |
| Velocidade andando / correndo | `2.4 m/s` / `4.0 m/s` | Corredor de `10 m` leva ~`4 s` andando |
| Alcance de interação | `1.40 m` | Cone frontal de `±60°` ou proximidade direta |
| Largura mínima de passagem | `1.20 m` | Nunca deixar fresta `< 1.10 m` entre móveis |
| Largura típica de corredor | `4.50 – 6.00 m` | Amplo o suficiente para ver e contornar inimigos com folga |
| Sala padrão (saguão / quarto) | `9.00 × 9.00 m` a `11.0 × 11.0 m` | Evita sensação claustrofóbica em câmeras fixas |
| Pé-direito (altura da sala) | `3.20 – 3.60 m` | Espaço para câmeras altas (`y = 2.6 – 3.0 m`) |
| Porta padrão | `1.10 m (L) × 2.20 m (A)` | Encostada na parede, zona de gatilho `1.75 m` |
| Altura de mesa / balcão | `0.80 m` | Itens sobre mesa ficam em `y = 0.84 m` |
| Distância de segurança no spawn de inimigo | `≥ 4.50 m` da porta de entrada (+ `1.6 s` de graça) | Jogador sempre tem tempo para se orientar, mirar ou recuar |

---

## 2. Sistema de Coordenadas da Sala

Cada sala tem seu sistema local centrado no chão:
- `x ∈ [-w/2, +w/2]` (Oeste → Leste)
- `z ∈ [-d/2, +d/2]` (Norte → Sul)
- `y ∈ [0, h]` (Piso → Teto)

### Regras para móveis (`props`)
- Todo `prop` define **visual e colisão (AABB) juntos** — o que o jogador vê é exatamente onde bate.
- Deixe sempre margem caminhável `≥ 1.20 m` ao redor de passagens principais e na frente de portas (`1.40 m` livres diante de toda porta).
- Móveis encostados na parede têm folga `0.02 m` para evitar *z-fighting*.

### Cenários Externos (`environment: "outdoor"`)
Episódios podem começar ou ter trechos ao ar livre (rua, beco, pátio, estacionamento, plataforma) seguindo o padrão **Silent Hill 1 / RE2 (rua inicial)**:
- **Sem teto + Neblina como horizonte:** omita o teto (`ceiling`) e combine `scene.background` escuro com `FogExp2` mais denso (`0.08–0.14`) para esconder o fim do mapa naturalmente.
- **Limites físicos naturais:** nunca use "parede invisível no meio do nada". Delimite a área caminhável com fachadas de prédios, muros, grades de ferro, carros batidos/estacionados, contêineres ou fileiras de `dead_tree`.
- **Ilhas de luz:** use postes de rua e letreiros (`PointLight` espaçadas) criando poças de luz na escuridão/chuva — guiando o olhar do jogador para portas, placas e itens.
- **Câmeras externas:** podem subir para **`y = 2.8 – 4.0 m`** (cantos de prédios/postes) ou usar ângulos clássicos de esquina olhando ao longo da calçada, mantendo 100% de cobertura das `CameraZone` e raycast livre.
- **Portas e transições:** portões de grade, portas de entrada de prédios ou passagens de beco funcionam com a mesma transição de porta (`~0.8 s`).

---

## 3. Câmeras Fixas (Estilo Resident Evil 1)

### Regras de enquadramento
1. **Zonas de gatilho (`zone: Rect`):**
   - Toda sala é fatiada em retângulos no plano `XZ` (`minX, maxX, minZ, maxZ`).
   - **100% da área caminhável** deve estar coberta por pelo menos 1 zona.
   - Zonas vizinhas podem ter pequena sobreposição (`0.20 m`) com histerese para evitar troca frenética de câmera na borda.
2. **Posição da câmera (`pos`):**
   - Preferencialmente em cantos altos: `y ∈ [2.4, 2.8] m` (ou `1.6 m` em ângulos dramáticos de corredor/baixo-para-cima).
   - Distância mínima de qualquer parede/teto/prop: `≥ 0.35 m` (nunca dentro de geometria).
   - `fov`: entre `48°` e `60°` (padrão `54°`).
3. **Alvo (`target`):**
   - Aponta para o centro da zona de gatilho em `y ≈ 1.0 – 1.2 m` (altura do tronco do jogador), enquadrando a entrada principal e os pontos interativos daquela zona.
4. **Visibilidade obrigatória (Raycast):**
   - A linha reta entre `camera.pos` e:
     - o centro da sua `zone` (em `y = 1.1 m`), e
     - todo item, porta, documento ou painel interativo dentro daquela `zone`
     **não pode ser bloqueada** por paredes ou móveis altos.
5. **Continuidade de movimento no corte de câmera (Anti-tontura):**
   - No modo de controle relativo à câmera (padrão moderno/acessível), quando a câmera corta enquanto o jogador mantém o direcional pressionado, a engine **mantém o vetor de direção anterior** até o jogador soltar ou mudar significativamente o analógico/tecla.
   - Opcionalmente, o jogador pode ativar **Tank Controls** nas configurações (estilo RE1 puro).

---

## 4. Posicionamento de Itens, Sinais e Inimigos

### Itens e arquivos coletáveis
- **Telegrafia visual:** todo item ou bilhete interativo tem leve brilho pulsante/contraste PS1 + ícone discreto na HUD quando o jogador entra no raio de `1.40 m`. Nunca fazer "caça ao pixel".
- **Altura coerente:** no chão (`y = 0.15 m`), sobre mesa/balcão (`y = mesa.h + 0.04 m`), ou na parede (`y = 1.45 m` para placas, painéis e telefones).
- **Contraste de enquadramento:** se o item for essencial para progredir, deve ficar visível no 1º frame em que a câmera daquela zona ativa (ou explicitamente descrito por uma pista escrita/rádio).

### Placas e sinais no idioma
- Colocados a `y = 1.50 – 2.10 m` ao lado ou acima de portas e painéis.
- Sempre voltados para a câmera que enquadra aquela parede (nunca de costas ou em ângulo rasante ilegível).
- Ao chegar a `≤ 1.60 m`, o jogador pode apertar **Interagir** para ler em close-up (com o inspetor tático de palavras).

### Inimigos (modo `survival`)
- Spawn sempre a `≥ 3.20 m` de qualquer porta da sala, dando tempo para o jogador vê-lo/ouvi-lo e decidir entre mirar ou recuar.
- Toda sala com inimigo precisa de **espaço de manobra** (`≥ 2.60 m` de largura ou um móvel central contornável) para que o episódio seja concluível mesmo se o jogador economizar munição.

---

## 5. Grafo de Salas e Zero Soft-Lock

### Tamanho por escopo
- **Episódio curto (5–10 min):** `3 a 5 salas`, `2 a 3 trancas`, `0 a 2 inimigos`, `saveMode: "none"`.
- **Capítulo completo (25–60 min):** `10 a 20 salas`, loop com atalhos destraváveis, `1 a 2 Save Rooms` (sem inimigos, música calma, ponto de save + baú), `saveMode: "save-room"`.

### Regras de progressão (Zero Soft-Lock)
1. **Dependência acíclica:** nenhuma chave/código/pista pode estar trancada atrás da própria porta que ela abre.
2. **Pista antes do puzzle:** toda informação necessária para resolver um puzzle (`choose-door`, `glyph-panel`, `sequence`) deve estar acessível **antes** de chegar à tranca — em bilhete, placa ou rádio alcançável sem abrir aquela tranca.
3. **Recursos suficientes:**
   - Em `survival`, o total de dano possível com a munição disponível na rota (considerando margem de 40% de erro) deve bastar para eliminar ameaças obrigatórias — **ou** deve existir rota de esquiva sem combate obrigatório.
   - Se a bateria da lanterna puder acabar, deve existir pelo menos 1 pilha extra na fase ou modo de luz de emergência mínima (nunca tela 100% preta sem saída).

---

## 6. Ritmo e Curva de Tensão

- **Regra dos 15 segundos:** o jogador nunca anda mais de ~15 s sem encontrar um estímulo (placa no idioma, som ambiente, bilhete, item, porta trancada ou ameaça).
- **Backtracking curto:** em episódios de 5–10 min, a distância entre pegar uma chave/pista e usá-la deve ser de **no máximo 2 salas**.
- **Estrutura de 3 Atos no mapa:**
  - **Sala 1 (Ato 1 — Seguro):** sem inimigo; apresenta a atmosfera, o primeiro bilhete (objetivo + mistério) e a primeira porta trancada.
  - **Salas 2–3 (Ato 2 — Tensão e Cruzamento):** introduz o perigo (inimigo ou pressão de recurso), rádio/áudio e pistas cruzadas que exigem leitura.
  - **Sala Final (Ato 3 — Clímax e Saída):** última tranca linguística + revelação do mistério + fuga.

---

## 7. Validação Automática e Modo Debug

### Checagens obrigatórias no `scripts/check-minigame.mjs`
1. **BFS de alcançabilidade:** simula coleta de itens, leitura de pistas, resolução de puzzles e abertura de portas a partir de `startRoomId` até atingir `goal`. Falha se qualquer objetivo ficar inalcançável.
2. **Limites e colisões:** verifica se `playerSpawn`, portas, itens, props e inimigos estão dentro de `[-w/2, w/2] × [-d/2, d/2]` e não colidem indevidamente.
3. **Cobertura de câmeras:** amostra uma grade de `0.5 m` no piso caminhável e confirma que 100% dos pontos livres caem em ≥1 `CameraZone`.
4. **Visibilidade (Raycast):** verifica oclusão entre cada câmera e os pontos interativos de sua zona.
5. **Segurança de spawn:** confirma distância `≥ 3.20 m` entre portas e spawns de inimigos.

### Modo Debug In-Game (`?debug=1`)
Disponível em qualquer rota `/jogos/[slug]?debug=1`:
- Desenha no chão os retângulos coloridos das `CameraZone` e as AABBs de colisão.
- Exibe linha de visão da câmera ativa e marcadores dos pontos interativos.
- Painel rápido para saltar entre salas (`Room 1..N`) e câmeras (`Cam 1..N`), ajustar `pos`/`target` ao vivo e copiar o JSON pronto para o arquivo do episódio.
- Usado no QA final para tirar **1 screenshot por câmera** antes de aprovar o episódio.

