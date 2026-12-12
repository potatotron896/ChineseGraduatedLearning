# Puzzles Estilo Resident Evil & Reaproveitamento de Salas

Este guia detalha como projetar **puzzles espaciais/narrativos estilo RE1/RE2** (sempre resolvidos pela leitura do idioma) e como **reaproveitar e evoluir salas já visitadas** em capítulos mais extensos.

---

## 1. Puzzles Estilo Resident Evil + Língua

Na engine WenDu, todo puzzle precisa seguir a regra de ouro: **se dá para resolver sem ler o texto no idioma-alvo, redesenhe**. Os tipos abaixo encaixam perfeitamente nos 3 formatos da engine (`choose-door`, `glyph-panel`, `sequence`) e em combinações com `items` / `worldFlags`:

### Arquétipos Clássicos (Adaptados ao Idioma)
1. **Painel Direcional / Senha de Caracteres (`glyph-panel`):**
   - *Clássico RE:* senha numérica ou símbolos em quadro/diário.
   - *No WenDu:* o jogador lê um relatório ou placa e digita os caracteres/radicais corretos (ex.: `东·北` para abrir o armeiro).
2. **Estátuas, Quadros ou Interruptores em Ordem (`sequence`):**
   - *Clássico RE:* apertar botões de quadros da galeria na ordem da vida ou acionar válvulas na sequência certa.
   - *No WenDu:* uma transcrição de rádio ou diário narra uma sequência temporal/espacial em frases curtas (ex.: *"Primeiro vá à delegacia (`警察局`), depois ao hospital (`医院`), e por fim ao subsolo (`地下`)"*).
3. **Escolha de Porta / Rota por Sinalização (`choose-door`):**
   - *Clássico RE:* portas idênticas com placas ou avisos sutis.
   - *No WenDu:* placas diegéticas no ambiente + pista em bilhete indicam qual porta é segura e qual leva a beco sem saída ou armadilha.
4. **Objeto-Chave em 2 Etapas / Fusível (`lockedByItemId` + `lockedByPuzzleId`):**
   - *Clássico RE:* restaurar energia com fusível para destrancar a porta eletrônica, ou usar uma chave falsa/molde antes da definitiva.
   - *No WenDu:* encontrar o item exige ler a etiqueta/descrição correta no ambiente (ex.: caixa de fusíveis `保险丝` vs. caixa médica `药箱`).

---

## 2. Reaproveitamento e Mudança em Salas Já Visitadas (Estilo RE1/RE2)

Capítulos longos (`saveMode: "save-room"`) não precisam de 30 salas únicas. O segredo do RE1 e RE2 é fazer o jogador **atravessar as mesmas salas em momentos diferentes da tensão**:

### A. Loop de Atalhos ("Trancada pelo outro lado")
- Uma porta no Hub central (ex.: Saguão ou Save Room) começa **trancada por dentro**.
- O jogador faz um arco longo por 2–3 salas, enfrenta um puzzle ou inimigo e chega ao **outro lado daquela porta**, destrancando-a definitivamente (`unlockedDoors`).
- **Efeito:** transforma um corredor linear num **circuito interconectado**, reduzindo o tédio do backtracking.

### B. Evolução da Mesma Sala por Gatilho (`requireFlag`)
- No RE1, você atravessa o corredor seguro no início; mais tarde, ao pegar uma chave ou avançar de ato, **novos inimigos** (*Hunters* / *Lickers*) ou **novos itens/pistas** surgem naquela mesma sala já visitada.
- **Como projetar:**
  - **Ida (Ato 1):** sala vazia ou com 1 ameaça lenta (foco em leitura e orientação).
  - **Volta (Ato 2/3, após `requireFlag`):** após coletar a chave/cartão principal, a sala ganha 1 inimigo mais ágil (ex.: `crawler`) ou um bloqueio que muda a rota — obrigando o jogador a usar o atalho ou o esconderijo que ele já conhecia!
  - *(Nota técnica: caso o episódio use `requireFlag` em `EnemyDef`/`ItemDef`, garantir que a engine e o `check-minigame.mjs` chequem essa flag na geração da sala e na simulação de munição.)*

### C. Cenário A / Cenário B (Reuso Total do Mapa)
- Como `rooms` é puro dado, um segundo episódio pode **importar o mesmo mapa de salas** trocando apenas `startRoomId`, spawns, itens, documentos e puzzles — criando uma campanha paralela (ex.: visão do outro personagem) com custo mínimo de level design.

