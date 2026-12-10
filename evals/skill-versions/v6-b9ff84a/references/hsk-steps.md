# Degraus pedagógicos e metas (HSK 3.0)

> Fonte única dos números: `STEP_SPECS` em `scripts/lib/story-core.mjs`. Se mudar uma meta, mude **lá** e atualize esta tabela.

Cada história tem um `targetHsk` inteiro (`1`, `2`, `3`, usado pelos filtros do app e pela velocidade do áudio) e um `pedagogicalStep` (`1`, `1.5`, `2`, `2.5`, `3`), obrigatório em histórias novas. O validador usa o `pedagogicalStep`. Histórias antigas sem ele usam o `targetRule` (modo legado).

| `pedagogicalStep` | `targetHsk` |
|---|---|
| 1, 1.5 | 1 |
| 2, 2.5 | 2 |
| 3 | 3 |

**Princípio de progressão (uma variável por vez):** primeiro sobe a **gramática** mantendo o vocabulário conhecido (`1.5`); depois mantém a gramática destravada e sobe o **vocabulário** (`2`).

## Vocabulário (% das palavras, sem pontuação; nomes próprios contam como HSK 1)

| Degrau | Metas |
|---|---|
| **1.0** Base / Conforto | ≥ 95% HSK 1 · ≤ 5% HSK 2 · 0% HSK 3+ |
| **1.5** Ponte gramatical | ≥ 88% HSK 1 · ≤ 12% HSK 2 (palavras novas bem repetidas) · 0% HSK 3+ |
| **2.0** HSK 2 suave | 80–85% HSK 1 · 15–20% HSK 2 · 0% HSK 3+ |
| **2.5** HSK 2 completo | 75–80% HSK 1 · 18–22% HSK 2 · ≤ 5% HSK 3 · 0% HSK 4+ |
| **3.0** Intermediário I | ≥ 75% HSK 1+2 · 15–20% HSK 3 · ≤ 5% HSK 4 · 0% HSK 5+ |

### Palavras temáticas (`themeWords`)
Algumas histórias precisam de uma palavra acima do nível sem a qual o tema não existe (`机器人` numa história de robôs, `剑` numa de espadachins). Declare-a em `themeWords` na história (ou com `@theme` no rascunho). Ela fica fora da conta do degrau, mas **todas as palavras temáticas juntas somam no máximo 3%** das palavras do capítulo. Use no máximo 1–2 por história e repita bastante (elas viram palavras-alvo).

## Gramática por degrau

- **1.0**: frases curtas, 1 oração por frase, ordem direta (STPVO). Foco em ler sem pinyin.
- **1.5**: estruturas HSK 2 com palavras HSK 1: `因为…所以…`, `虽然…但是…`, `觉得`, `得` de grau, modificadores maiores com `的`.
- **2.0**: mantém as estruturas do 1.5 (sem empilhar orações complexas) e sobe o vocabulário HSK 2 em diálogos e cenas do dia a dia.
- **2.5**: frases compostas mais longas, `比`, complementos de resultado/direção (`完`, `到`, `起来`, `出来`), `过`/`着`, `把` simples.
- **3.0**: narrativa mais livre, parágrafos densos, expressões idiomáticas simples, orações subordinadas naturais.

## Tamanho do capítulo e das frases

| Degrau | Frases | Hanzi (total) | Máx. hanzi por frase |
|---|---|---|---|
| 1.0 | 30–40 | 280–400 | 14 (ideal 6–12) |
| 1.5 | 32–45 | 350–500 | 18 |
| 2.0 | 40–50 | 480–680 | 18 |
| 2.5 | 45–55 | 550–780 | 22 |
| 3.0 | 55–75 | 800–1200 | 26 |

O capítulo precisa de começo, desenvolvimento (pelo menos 2 cenas ou momentos) e um gancho ou fecho emocional. Ganhe tamanho com cenas, diálogos e ações concretas, nunca repetindo frases para encher.

