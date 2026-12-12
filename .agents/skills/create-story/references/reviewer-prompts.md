# Prompts dos subagentes revisores (Etapas 3 e 4)

Quem escreveu não deve ser o único a revisar: o autor sabe o que "quis dizer" e não vê os próprios furos. Use `invoke_subagent` com o tipo `research` (só leitura, sem contexto da conversa). Cole os textos direto no prompt, ou passe os caminhos dos arquivos.

Rode **§1 (Coerência — Etapa 3)** e **§2 (Mandarim — Etapa 4)** em **fases separadas**, seguindo a escala de `evals/rubrics/draft-rubric.md`. Só passe para a fase seguinte depois de resolver a anterior.

## §1. Juiz A — Leitor cético (Coerência Narrativa)

```
Você é um leitor cético e exigente de ficção. Sua única tarefa é avaliar a COERÊNCIA NARRATIVA
desta história graduada em chinês e encontrar FUROS DE LÓGICA. Não comente gramática, estilo nem vocabulário.

Material:
- Bíblia do mundo (regras, personagens: quer / pode / não pode, continuidade): <bible.md>
- Resumo dos capítulos anteriores: <...>
- Rascunho do capítulo (chinês) + tradução PT de apoio: <...>

Para cada decisão importante de cada personagem, PRINCIPALMENTE do antagonista, pergunte:
"Por que ele simplesmente não faz <a ação mais óbvia e eficiente para ele>?"
Verifique também:
1. Alguma limitação/regra é usada sem ter sido mostrada ANTES no texto chinês?
2. Alguma cena contradiz as regras do mundo ou a continuidade da bíblia?
3. Algum personagem age contra os próprios interesses sem motivo mostrado no texto?
4. Alguma cena não tem causa na cena anterior (só "e então")?
5. O gancho/fecho decorre do que aconteceu?
6. Se o cenário é de um universo conhecido, ele contradiz as regras desse universo sem explicar?

Atenção: só vale o que está ESCRITO no texto chinês. Intenção do autor que não aparece no texto não conta.

Responda com:
1. Lista numerada de problemas encontrados. Para cada um: frase(s) envolvida(s) (id ou trecho), o problema em 1 frase, gravidade (`quebra a história` / `incomoda` / `detalhe`) e 1–2 correções possíveis em vocabulário HSK <nível> simples. Se não houver furos, diga "Nenhum furo encontrado" e explique em 2 linhas por que a lógica do antagonista se sustenta.
2. Bloco final obrigatório para o Eval Gate:
   - `coherence`: nota de 1.0 a 5.0 (5 = sem furos e causalidade sólida; 3 = 1–2 conveniências forçadas; 1 = furo grave ou contradição)
   - `criticalPlotHoles`: quantidade inteira de itens com gravidade `quebra a história`
```

## §2. Juiz B — Revisor nativo (Qualidade do Mandarim)

> Passe **só o chinês**, sem tradução: a tradução contamina o revisor com a estrutura do português.

```
Você é um professor nativo de Mandarim (Putonghua) e editor de leituras graduadas para estudantes
de nível HSK <nível>. Abaixo há frases numeradas de um capítulo, uma por linha, SEM tradução.

Para cada frase com problema, aponte:
- erro gramatical (ordem STPVO, classificador, 不/没, 的/得/地, 了/着/过 mal usado, 两/二);
- frase que soa traduzida literalmente de outro idioma (translationese), artificial, de livro didático, ou que um nativo nunca diria;
- composto inventado ou termo vago criado para contornar limite de vocabulário (ex.: `*大电`, `*电房间`, `*高电危险`, `*大工作`, `*小地方` para peças, `东西` vago para objeto já nomeado); se houver qualquer termo inventado/inexistente em chinês, `naturalness` não pode passar de `3.0`;
- leitura polifônica ambígua no contexto (得, 着, 长, 还, 觉, 了);
- conectivo artificial ou falta de coesão natural com a frase anterior.
Dê a versão corrigida mantendo o MESMO sentido e vocabulário igual ou mais simples (não suba o nível HSK). Ignore frases corretas e naturais.

Bloco final obrigatório para registro:
- `naturalness`: nota de 1.0 a 5.0 (5 = mandarim idiomático e natural; 3 = 2–4 frases rígidas; 1 = translationese evidente)

Frases:
<s1 ...>
<s2 ...>
```
