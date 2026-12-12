# Checklist Gramatical: as 5 regras sintáticas do Mandarim (Putonghua)

O maior erro em leitura graduada gerada por IA é o **translationese**: pensar a frase em português e trocar palavra por palavra por vocabulário HSK 1. Toda frase passa por estas 5 regras.

## 1. Ordem canônica (STPVO)
`Sujeito + [Tempo] + [Lugar: 在 + Local] + [Advérbio/Negação] + Verbo + [了/过/着] + Objeto`
- ✅ `我今天早上在咖啡店喝了一杯茶。`
- ❌ `*我喝了一杯茶在咖啡店今天早上。` (decalque do português)

## 2. Classificadores específicos (量词)
Nunca use `个` quando existe um classificador específico de HSK 1–3:
- Livros / cadernos / revistas → `本` (`一本书`)
- Xícaras / copos → `杯` (`一杯茶`)
- Roupas / assuntos → `件` (`一件衣服`, `一件事`)
- Animais pequenos / gatos / pássaros / mãos / relógio de pulso → `只` (`一只猫`, `一只手表`)
- Objetos longos / ruas / peixes / cães / rios → `条` (`一条街`, `一条狗`)
- Mesas / papéis / ingressos / fotos / camas → `张` (`一张票`)
- Veículos → `辆` (`一辆车`)
- Casas / lojas / empresas → `家` (`一家茶馆`)
- **Regra do dois:** antes de classificador use sempre `两` (`两个人`, `两点钟`), nunca `*二个人`.

## 3. Negação e adjetivos predicativos
- `有` só se nega com `没有` (nunca `*不有`).
- Ação que não aconteceu no passado: `没/没有` sem `了` (`昨天我没去`; nunca `*昨天我不去`, `*昨天我没去了`).
- Adjetivo predicativo simples leva advérbio de grau (`茶很香`, `他很高`). Sem `很`, a frase sugere contraste.

## 4. Partículas estruturais e aspecto
- `的`: Modificador + 的 + Substantivo (`好喝的茶`).
- `得`: Verbo + 得 + Complemento (`说得很好`).
- `地`: Advérbio + 地 + Verbo (`慢慢地走`).
- `了`: ação concluída ou mudança de estado. Não ponha `了` em todo verbo no passado.

## 5. Polifônicos (多音字) e tone sandhi
- `得`: `de` (`觉得`, `说得很好`) · `děi` (`我得走了`) · `dé` (`得到`)
- `着`: `zhe` (`看着`) · `zháo` (`睡着`, `着急`)
- `长`: `cháng` (`很长`) · `zhǎng` (`长大`)
- `还`: `hái` (`还有`) · `huán` (`还书`)
- `觉`: `jué` (`觉得`) · `jiào` (`睡觉`)
- `了`: `le` (partícula) · `liǎo` (`了解`, `受不了`)
- Sandhi para mencionar nas notas quando relevante: `你好 ní hǎo`, `不` antes de 4º tom vira `bú` (`不是 bú shì`), `一` muda de tom (`一个 yí gè`, `一天 yì tiān`).

O `pinyinText` de cada frase e o `pinyin` do token devem refletir a leitura contextual correta. Use `override` no token quando o léxico tiver outra leitura (ver `tokens-and-etymology.md`).

## 6. Proibição de compostos inventados e termos vagos ("gambiarras de HSK")
Nunca crie palavras ou expressões juntando hanzi de HSK 1–2 ao pé da letra para driblar o limite de vocabulário do `check-story.mjs`:
- ❌ `*电房间` / `*电脑房间` → ✅ `电脑房` / `房间`
- ❌ `*大电` / `*总电键` / `*高电危险` → termos técnicos inexistentes ou errados em chinês (`高压危险`, `总开关`). Se a palavra real for acima do degrau, **mude a cena** (ou use `@theme` dentro do limite de 3%).
- ❌ `*小地方` / `*黑地方` para peças ou componentes, `*蓝东西` / `*修电脑的东西` para objetos já nomeados (`蓝卡`, `工具`).
- ❌ `*大工作` (`重要的工作` / `大事`), `*黑手机` para tela apagada (`手机屏幕`), `*不一般` com sentido negativo (`很奇怪`).
- ❌ `*公司下面` para andar inferior (`楼下` / `地下`).


