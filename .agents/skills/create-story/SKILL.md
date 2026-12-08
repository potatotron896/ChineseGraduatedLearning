---
name: create-story
description: Protocolo oficial para criar, revisar gramaticalmente e integrar histórias de leitura graduada em Mandarim (HSK 3.0) no aplicativo WenDu (文读), garantindo 100% de naturalidade gramatical, respeito estrito às porcentagens de nível HSK, decomposição etimológica de palavras e caracteres em Português (PT-BR) e geração de áudio neural sincronizado.
---

# Skill: Criação de Histórias Graduadas de Mandarim (`create-story`)

Use esta skill sempre que o usuário pedir para criar, traduzir, expandir ou editar uma história ou capítulo em Mandarim no projeto **WenDu (文读)**.

---

## 1. Regra de Ouro: Protocolo Two-Pass (Gramática Nativa Primeiro, Matemática HSK Depois)

O maior erro ao gerar histórias de leitura graduada por IA é o **"Translationese"** (pensar na frase em português/inglês e trocar palavra por palavra por vocabulário do HSK 1). Isso destrói a sintaxe chinesa.

Você **DEVE** seguir este protocolo em duas passagens antes de salvar qualquer história:

### Passagem 1: Escrita & Auditoria Gramatical de Mandarim Padrão (*Putonghua*)
Toda frase criada deve passar pelo checklist de **5 Regras Sintáticas do Mandarim**:

1. **Ordem Canônica da Frase (STPVO):**
   - Estrutura obrigatória: `Sujeito + [Marcador de Tempo] + [Marcador de Lugar: 在 + Local] + [Advérbio/Negação] + Verbo + [Aspecto 了/过/着] + Objeto`.
   - *Correto:* `我今天早上在咖啡店喝了一杯茶。` (Eu hoje de manhã na cafeteria bebi uma xícara de chá.)
   - *Proibido (decalque do português):* `*我喝了一杯茶在咖啡店今天早上。`
2. **Classificadores Obrigatórios e Específicos (量词 - Measure Words):**
   - Nunca use `个 (gè)` para substantivos que exigem classificadores específicos do HSK 1–3:
     - Livros / cadernos / revistas → `本 (běn)` (`一本书`)
     - Xícaras / copos → `杯 (bēi)` (`一杯茶`, `一杯水`, `一杯咖啡`)
     - Roupas (camisa, casaco) / assuntos → `件 (jiàn)` (`一件衣服`, `一件事`)
     - Animais pequenos / gatos / pássaros / mãos → `只 (zhī)` (`一只猫`)
     - Objetos longos / ruas / peixes / cães / rios → `条 (tiáo)` (`一条街`, `一条狗`)
     - Mesas / papéis / ingressos / fotos / camas → `张 (zhāng)` (`一张桌子`, `一张票`)
     - Veículos → `辆 (liàng)` (`一辆车`)
     - Casas / lojas / empresas → `家 (jiā)` (`一家茶馆`, `一家医院`)
   - **Regra do Dois (`两` vs `二`):** Antes de qualquer classificador, use sempre `两 (liǎng)` (`两个人`, `两本书`, `两点钟`) e **nunca** `二` (`*二个人`).
3. **Negações (`不` vs `没 / 没有`) e Adjetivos Predicativos:**
   - Para o verbo `有` (ter/haver), a negação é **sempre** `没有` (nunca `*不有`).
   - Para ações que não aconteceram no passado, use `没` ou `没有` sem `了` no final (`昨天我没去`, nunca `*昨天我不去` nem `*昨天我没去了`).
   - Para adjetivos predicativos simples sem comparação (ex: "O chá é aromático", "Ele é alto"), use um advérbio de grau como `很 (hěn)` (`茶很香`, `他很高`), pois em Mandarim `茶香` sem `很` implica contraste ("o chá é cheiroso, mas outra coisa não é").
4. **As Três Partículas Estruturais (`的`, `得`, `地`) e Aspecto (`了`):**
   - `的 (de)`: Modificador + `的` + Substantivo (`我的朋友`, `好喝的茶`).
   - `得 (de)`: Verbo + `得` + Complemento de grau/resultado (`说得很好`, `走得很快`).
   - `地 (de)`: Advérbio + `地` + Verbo (`高兴地说`, `慢慢地走`).
5. **Verificação de Polifônicos (多音字 - Duōyīnzì):**
   - Verifique o Pinyin contextual de caracteres com mais de uma leitura:
     - `得`: partícula `de` (`觉得 juéde`, `说得很好 shuō de hěn hǎo`) vs verbo modal `děi` ("precisar": `我得走了 wǒ děi zǒu le`) vs obter `dé` (`得到 dédào`).
     - `着`: partícula durativa `zhe` (`看着 kànzhe`) vs alcançar/dormir/ansioso `zháo` (`睡着 shuìzháo`, `着急 zháojí`).
     - `长`: comprido `cháng` (`很长 hěn cháng`) vs crescer/chefe `zhǎng` (`长大 zhǎngdà`).
     - `还`: ainda `hái` (`还有 háiyǒu`) vs devolver `huán` (`还书 huán shū`).
     - `觉`: sentir/achar `jué` (`觉得 juéde`) vs sono `jiào` (`睡觉 shuìjiào`).
   - Aplique também as regras de **Tone Sandhi** nas explicações quando relevante (`你好 nǐ hǎo`, `不` antes de 4º tom vira `bú` como em `不是 bú shì`, `不对 bú duì`).

---

## 2. Regras de Distribuição Percentual e Degraus Pedagógicos (HSK 3.0)

Cada história tem um `targetHsk` inteiro (`1`, `2`, `3`... para o validador e filtros) e um **degrau pedagógico** (`1.0`, `1.5`, `2.0`, `2.5`, `3.0`).

> **Princípio de Progressão (uma variável por vez):** nunca aumente vocabulário novo e complexidade gramatical ao mesmo tempo. Primeiro sobe-se a **gramática** mantendo o vocabulário conhecido (`1.5`); depois mantém-se a gramática destravada para subir o **vocabulário** (`2.0`).

Distribuição de palavras (excluindo pontuação; nomes próprios como `林明 Lín Míng` ou `小美 Xiǎoměi` contam como HSK 1):

- **HSK 1.0 — Base / Conforto (`targetHsk: 1`):**
  - **Vocabulário:** **≥ 95% HSK 1** · **≤ 5% HSK 2** · **0% HSK 3+**
  - **Gramática:** frases curtas (6–12 caracteres), 1 oração por frase, ordem direta (STPVO). Foco em fluidez visual sem Pinyin.
- **HSK 1.5 — Ponte Gramatical (`targetHsk: 1`):**
  - **Vocabulário:** **≥ 88% HSK 1** · **≤ 12% HSK 2** (palavras novas muito repetidas) · **0% HSK 3+**
  - **Gramática:** introduz estruturas do HSK 2 usando palavras conhecidas do HSK 1 — conectivos (`因为…所以…`, `虽然…但是…`), `觉得`, `得` de grau, modificadores maiores com `的`. Frases de 10–18 caracteres.
- **HSK 2.0 — HSK 2 Suave (`targetHsk: 2`):**
  - **Vocabulário:** **80% a 85% HSK 1** · **15% a 20% HSK 2** · **0% HSK 3+**
  - **Gramática:** mantém as estruturas já destravadas no `1.5` (sem empilhar múltiplas orações complexas), agora expandindo o vocabulário HSK 2 em diálogos e cenas cotidianas.
- **HSK 2.5 — HSK 2 Completo / Ponte HSK 3 (`targetHsk: 2`):**
  - **Vocabulário:** **75% a 80% HSK 1** · **18% a 22% HSK 2** · **≤ 5% HSK 3**
  - **Gramática:** frases compostas mais longas (até 22 caracteres), comparações (`比`), complementos de resultado/direção (`完`, `到`, `起来`, `出来`), partícula `过`/`着` e construções simples com `把`.
- **HSK 3.0 — Intermediário I (`targetHsk: 3`):**
  - **Vocabulário:** **≥ 75% HSK 1 + HSK 2** · **15% a 20% HSK 3** · **≤ 5% HSK 4**
  - **Gramática:** narrativa mais livre, parágrafos densos, expressões idiomáticas simples e orações subordinadas naturais.

> **Como validar a matemática:** Após criar ou editar o arquivo da história, sempre execute `npm run story:build`. O script `scripts/build-story.mjs` calculará a porcentagem matemática exata de cada capítulo e da história inteira, atualizará o campo `hskDistribution` automaticamente e avisará se a porcentagem estiver fora da meta.

---

## 3. Estrutura Etimológica Obrigatória em Cada Palavra (`StoryToken`)

O diferencial pedagógico do **WenDu** é que ao clicar em qualquer palavra da história, o usuário vê **duas camadas de explicação em Português (PT-BR)**:

1. **Camada da Palavra (`meaningPt` + `compoundLogicPt`):**
   - `meaningPt`: O que a palavra significa naquela frase (ex: `"computador"`, `"cafeteria"`, `"com certeza"`).
   - `compoundLogicPt`: **A partir de quais palavras/caracteres ela é formada e por que juntas significam isso.**
     - *Exemplo para `电脑 (diànnǎo)`:* `"Formada por 电 (eletricidade) + 脑 (cérebro) → literalmente 'cérebro elétrico', ou seja, computador."`
     - *Exemplo para `茶馆 (cháguǎn)`:* `"Formada por 茶 (chá) + 馆 (estabelecimento/pavilhão) → casa de chá tradicional."`
     - *Exemplo para palavras de 1 caractere como `喝 (hē)`:* `"Verbo simples de ação oral: radical 口 (boca) + fonético 曷 → ato de beber líquidos."`
2. **Camada de Cada Caractere (`characters: CharacterEtymology[]`):**
   - Para **cada** Hanzi que compõe a palavra (se a palavra tem 2 caracteres, o array `characters` tem 2 itens; se tem 1, tem 1 item):
     - `char`: O caractere individual (ex: `"脑"`).
     - `pinyin`: O pinyin individual (ex: `"nǎo"`).
     - `hskLevel`: O nível HSK 3.0 do caractere.
     - `isolatedMeaningPt`: O que o caractere significa isoladamente (ex: `"cérebro / mente / cabeça"`).
     - `formationExplanationPt`: Como o símbolo é formado graficamente e etimologicamente (ex: `"Composto fono-semântico: traz o radical 月 (肉, carne/órgão do corpo) à esquerda e o componente 亠+凶 à direita representando a cabeça e a fontanela."`).
     - `components`: Lista dos radicais e partes constituintes (`symbol`, `pinyin`, `meaningPt`, `role`: `"semântico" | "fonético" | "pictográfico" | "estrutural"`).

---

## 4. Passo a Passo para Adicionar uma Nova História

1. **Criar ou atualizar o dicionário de caracteres/palavras** em `src/data/character-dictionary.ts` para que todos os caracteres e palavras usados na história tenham decomposição rica e reutilizável.
2. **Adicionar os capítulos e frases da história** em `src/data/stories-raw.ts` (incluindo `grammarNotes` em Português para explicar a estrutura das frases).
3. **Executar o script de build de histórias e áudio neural:**
   ```bash
   npm run story:build
   ```
   Esse comando:
   - Hidrata todos os tokens com o dicionário etimológico completo;
   - Calcula as porcentagens reais de HSK 3.0 (`hskDistribution`) por capítulo e por história;
   - Conecta ao `msedge-tts` (`zh-CN-XiaoxiaoNeural` ou `zh-CN-YunxiNeural`) para gerar os arquivos `.mp3` reais em `public/audio/stories/<slug>/chapter-<n>.mp3` e sincroniza os timestamps (`startMs` e `endMs`) de cada palavra e frase em `src/data/stories-built.json`.


---

## 5. Briefing Narrativo do Capítulo (Obrigatório antes de escrever)

Antes de escrever, defina (e mostre ao usuário) este briefing. Ele complementa a Passagem 1 (gramática) e a Seção 2 (porcentagens).

**Entradas:** número e título do capítulo; resumo da história; resumo dos capítulos anteriores; evento do capítulo; nível HSK (`targetHsk`) e **degrau pedagógico** (`1.0`, `1.5`, `2.0`, `2.5` ou `3.0`); personagens; palavras-alvo novas; palavras de revisão.

### 5.1 Tamanho do capítulo (capítulos curtos demais não ensinam)

| Degrau | Frases | Caracteres (total) |
|--------|--------|--------------------|
| HSK 1.0 | 30 a 40 | 280 a 400 |
| HSK 1.5 | 32 a 45 | 350 a 500 |
| HSK 2.0 | 40 a 50 | 480 a 680 |
| HSK 2.5 | 45 a 55 | 550 a 780 |
| HSK 3.0 | 55 a 75 | 800 a 1200 |

O capítulo deve ter começo, desenvolvimento (pelo menos 2 cenas ou momentos) e um gancho ou fecho emocional. Não repita frases só para encher: ganhe tamanho com cenas, diálogos e ações concretas.

### 5.2 Palavras-alvo e de revisão
- **Palavras-alvo novas** (introduzidas no capítulo): cada uma aparece **no mínimo 5 vezes**, em frases e contextos diferentes (sujeito, objeto, diálogo, pensamento, negação ou pergunta quando natural).
- **Palavras de revisão** (de capítulos anteriores): cada uma aparece **no mínimo 2 vezes**.
- Nomes próprios dos personagens são sempre permitidos.
- Vocabulário: use apenas palavras do nível-base e abaixo. A lista permitida é o teto; as porcentagens da Seção 2 continuam valendo.

### 5.3 Estrutura das frases
- **Limite de caracteres por frase (conforme o degrau):**
  - `HSK 1.0`: **6 a 12 caracteres** (máx. 14), uma ideia simples por frase.
  - `HSK 1.5` e `HSK 2.0`: **máximo de 18 caracteres** por frase (ex.: conectivos de duas cláusulas curtas).
  - `HSK 2.5`: **máximo de 22 caracteres** por frase.
  - `HSK 3.0`: **máximo de 26 caracteres** por frase.
- Gramática: respeite estritamente o escopo do degrau na Seção 2 (inclui `了`, `的`, `得`, `地`, `很`, `没有` conforme a Passagem 1). No `HSK 1.5`, priorize gramática HSK 2 com vocabulário HSK 1; no `HSK 2.0`, mantenha a gramática acessível enquanto sobe o vocabulário.
- Frases naturais, como um nativo escreveria. Evite chinês de livro didático.

### 5.4 Padrão repetido (obrigatório)
Use **pelo menos 1** padrão que se repita no capítulo, para repetir vocabulário naturalmente:
- refrão do personagem (uma fala ou gesto de assinatura);
- cena paralela (a mesma ação em dois lugares ou momentos, com pequena variação);
- diálogo em espelho (duas falas com a mesma estrutura).

### 5.5 Mostrar, não dizer
O texto deve **mostrar** o conflito e a emoção do personagem com ações e sinais físicos concretos (mãos, olhar, respiração, objetos, ambiente), e não só nomear sentimentos. Ex.: prefira `他看着茶，没有喝。` a `他很不高兴。`.

### 5.6 Checklist de validação (antes de salvar)
1. Contagem de frases e caracteres dentro da tabela 5.1.
2. Tamanho e complexidade gramatical das frases dentro do limite do degrau escolhido (5.3 e Seção 2).
3. Cada palavra-alvo com 5 ou mais ocorrências; cada palavra de revisão com 2 ou mais.
4. Pelo menos um padrão repetido (5.4) identificado.
5. Pelo menos 3 momentos de "mostrar, não dizer" (5.5).
6. Nenhuma palavra fora do vocabulário permitido.
7. Auditoria gramatical da Passagem 1 concluída.
8. Rodar `npm run story:build` e corrigir qualquer aviso de porcentagem.
9. Garantir que o quiz ao final de cada capítulo envolva perguntas com áudio (incluindo `type: "listening"` e `audioStartMs`/`audioEndMs` preenchidos a partir dos timestamps gerados em `src/data/stories-built.json`).

### 5.7 Mini-Desafio de Compreensão (`comprehensionQuiz` — obrigatório com áudio)
Todo quiz ao final dos capítulos **sempre deve envolver perguntas com áudio** da narração do próprio capítulo (`audioStartMs` e `audioEndMs` com `audioEndMs > audioStartMs`). Se `comprehensionQuiz` for omitido, o app gera automaticamente 3 desafios (Cloze com áudio, Compreensão Auditiva e Vocabulário em Contexto).

Quando escrever `comprehensionQuiz` autoral (3 perguntas):
- **Obrigatório — 1 pergunta de Compreensão Auditiva (`type: "listening"`):** escolha uma frase real do capítulo, preencha `audioStartMs` e `audioEndMs`, peça em `promptPt` para ouvir o trecho e responder sobre o significado/contexto, coloque o Hanzi em `hintPt` (exibido como *"Ver Hanzi (dica)"*) e **não** preencha `promptZh` para não entregar a resposta antes da escuta.
- **1 pergunta de interpretação (`type: "comprehension"`):** sobre eventos/motivações do capítulo — com `promptZh` e `promptPinyin` no nível HSK da história, `promptPt`, 3–4 `options` plausíveis, `explanationPt` clara e, sempre que aplicável, `audioStartMs`/`audioEndMs` da frase-chave.
- **1 pergunta de lacuna (`type: "cloze"`):** usando uma frase real do capítulo com uma das `targetWords` substituída por `____`, `targetVocab` preenchido para permitir salvar no SRS em 1 clique, e `audioStartMs`/`audioEndMs` da frase para permitir ouvir o trecho.

> **Sincronização dos timestamps de áudio:** Os campos `startMs` e `endMs` de cada frase são gerados pelo `msedge-tts` ao rodar `npm run story:build` (salvos em `src/data/stories-built.json`). Após o primeiro `npm run story:build`, copie os valores `startMs` e `endMs` das frases escolhidas para `audioStartMs` e `audioEndMs` no `comprehensionQuiz` e execute `npm run story:build` novamente.

Na resposta final, informe a contagem de frases, caracteres e ocorrências de cada palavra-alvo.
