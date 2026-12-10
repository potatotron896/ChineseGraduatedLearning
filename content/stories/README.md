# content/stories

Material de autoria das histórias (não é carregado pelo app):

- `<slug>/bible.md`: bíblia da série (regras do mundo, personagens, continuidade). Modelo em `.agents/skills/create-story/references/series-bible-template.md`.
- `<slug>/ch-<n>.draft.txt`: rascunho em texto puro de cada capítulo, validado com:

```
node scripts/check-story.mjs --draft=content/stories/<slug>/ch-<n>.draft.txt
```

Fluxo completo na skill `.agents/skills/create-story/SKILL.md`.

