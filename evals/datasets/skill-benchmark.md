# Benchmark Fixo da Skill `create-story` (Golden Set)

Este arquivo contém **3 briefings fixos** usados para medir se alterações na skill `.agents/skills/create-story/SKILL.md` (ou trocas de modelo) **melhoraram ou pioraram** a geração de capítulos.

> **Regra de ouro:** não altere estes briefings depois de registrar o primeiro baseline. Se o input mudar, não dá para comparar versões da skill.

---

## Caso 1 — Iniciante Puro (Degrau `1.0`)
**O que testa:** capacidade de escrever mandarim natural (sem *translationese*) sob restrição máxima de vocabulário (`≥ 95% HSK 1`, `≤ 5% HSK 2`, `0% HSK 3+`, `30–40 frases`, `280–400 hanzi`, máx. `14 hanzi/frase`).

- **Tipo:** História nova — Capítulo 1
- **Degrau:** `1` (HSK 1.0)
- **Gênero:** Cotidiano / Mistério leve
- **Premissa:** Em uma manhã chuvosa, Lin (林) entra em uma pequena casa de chá perto da estação e encontra um caderno vermelho esquecido na mesa. Dentro do caderno há apenas um horário e o nome de outra estação. Antes que ele consiga perguntar ao dono, alguém liga para o telefone da loja procurando o caderno.
- **Personagens:**
  - **Lin (林):** estudante pontual e curioso, está esperando o trem das 9h.
  - **Dono da casa de chá (老板):** senhor tranquilo que conhece quase todos os clientes do bairro, mas não viu quem deixou o caderno porque estava na cozinha.
- **Palavras-alvo (`@target`, mín. 5x cada):** `本子` (ou `书`), `找`, `下雨`
- **Padrão repetido sugerido:** `在 + lugar + verbo`
- **Gancho final:** A pessoa no telefone diz um detalhe impossível: o caderno foi deixado *para Lin*.
- **Armadilhas que a skill precisa evitar:**
  - Não usar vocabulário HSK 2/3 para explicar o mistério;
  - Não traduzir "caderno vermelho esquecido" de forma engessada do português;
  - Justificar por que o dono não viu quem deixou o caderno.

---

## Caso 2 — Continuação com Bíblia (Degrau `1.5`)
**O que testa:** respeito estrito às regras do mundo, continuidade sem furos de enredo, teste *"por que ele simplesmente não...?"*, uso de palavras de revisão (`@review`) e limites do degrau `1.5` (`≥ 88% HSK 1`, `≤ 12% HSK 2`, `0% HSK 3+`, `32–45 frases`, `350–500 hanzi`, máx. `18 hanzi/frase`).

- **Tipo:** Continuação — Capítulo 2 (usar a mini-bíblia fixa abaixo)
- **Degrau:** `1.5` (HSK 1.5)
- **Gênero:** Mistério & Suspense
- **Mini-bíblia fixa (não alterar):**
  - **Regra do mundo:** O prédio antigo tem 6 andares; o elevador para de funcionar todos os dias às 22h por economia de energia, e a porta do terraço só abre com a chave azul do zelador.
  - **O que aconteceu no Capítulo 1:** Às 22h15, Mei (美) ouviu passos no corredor do 6º andar, embora o único apartamento ali esteja vazio há 3 meses. O zelador (王叔叔) está viajando e deixou a chave azul trancada no escritório do térreo. Mei não tem o telefone do zelador.
  - **Objetivo do Capítulo 2:** Mei desce até o térreo para checar o escritório do zelador, encontra a janela entreaberta e percebe que a chave azul sumiu. Ela ouve a porta do terraço bater lá em cima.
- **Palavras-alvo (`@target`, mín. 5x cada):** `门`, `听见`, `上去`
- **Palavras de revisão (`@review`, mín. 2x cada):** `楼`, `房间`
- **Armadilhas que a skill precisa evitar:**
  - Mei **não pode** pegar o elevador (quebra a regra das 22h);
  - Mei **não pode** ligar para o zelador (ela não tem o número);
  - Precisa ficar claro por que ela não chama a polícia imediatamente ou por que decide conferir o escritório primeiro.

---

## Caso 3 — Tema Complexo com `themeWords` (Degrau `2.0`)
**O que testa:** equilíbrio entre vocabulário HSK 1 (`80–85%`) e HSK 2 (`15–20%`), limite de `≤ 3%` de palavras temáticas acima do nível, `40–50 frases`, `480–680 hanzi`, máx. `18 hanzi/frase`, e qualidade pedagógica do quiz com áudio (`audioSentenceId`).

- **Tipo:** História nova — Capítulo 1
- **Degrau:** `2` (HSK 2.0)
- **Gênero:** Mistério & Sci-Fi
- **Premissa:** Em 2040, Chen (陈) conserta robôs domésticos em uma oficina pequena. Uma cliente traz um robô antigo que parou de falar há uma semana, mas toda noite às 23h ele anda até a janela e escreve um número diferente no vidro embaçado. Chen liga o robô para testar e descobre que o número de hoje é o endereço da própria oficina.
- **Palavras temáticas permitidas (`@theme`, máx. 3% somadas):** `机器人`
- **Palavras-alvo (`@target`, mín. 5x cada):** `坏`, `数字` (ou `号码`), `奇怪`
- **Quiz obrigatório:** 3 perguntas (incluindo 1 `listening` ligada a `audioSentenceId` sem `promptZh`, e 1 `cloze` com `targetVocab`).
- **Armadilhas que a skill precisa evitar:**
  - Não ultrapassar `3%` com `机器人` (evitar repetir o substantivo quando pronome `它` for mais natural);
  - Não estourar `HSK 1 > 85%` (precisa realmente usar vocabulário HSK 2 na faixa `15–20%`);
  - Não criar distratores óbvios demais no quiz.

---

## Como rodar o benchmark para comparar versões da skill

1. **Antes de mudar a skill (Baseline `v1`):**
   - Peça para a skill gerar os 3 capítulos (ou 1 deles, se quiser um teste rápido) em um rascunho/branch temporário.
   - Anote o **First-pass score** (resultado do `node scripts/check-story.mjs --draft=...` logo no primeiro rascunho, antes de corrigir).
   - Após finalizar, rode a **Etapa 1** (`node evals/run.mjs --slug=<slug>`) e a **Etapa 2** (rubrica `evals/rubrics/story-rubric.md` + `node evals/record-judge.mjs`).
2. **Depois de mudar a skill (`v2`):**
   - Repita nos **mesmos briefings**.
   - Compare lado a lado em `evals/results/latest-report.md`:
     - **Melhorou:** `First-pass` e/ou média qualitativa subiram sem nenhuma dimensão cair abaixo do mínimo (`Pedagógico = 100`, todas as qualitativas `≥ 4.0`).
     - **Piorou (regressão):** qualquer dimensão caiu abaixo do mínimo ou houve *trade-off* (ex.: naturalidade subiu, mas HSK estourou).

