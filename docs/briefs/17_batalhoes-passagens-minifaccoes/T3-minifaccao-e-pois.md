# Tarefa T3: mini-facção local e POIs de bandidos que mudam

**Feature:** `docs/features/17_batalhoes-passagens-minifaccoes.md` (regras 3, 4, 5 e 6, só a escolha da personalidade)
**Estado:** pendente (depois de T1 e T2). **Modelo:** opus. **Effort:** alto. **Paralela com:** nenhuma.
Briefing completo será detalhado ao começar, a partir da feature (regras 3 a 6). Novos: `js/macro/minifac.js`, `js/modifiers/minifac-modifiers.js` (números: 30-70%, 50%, 2-5 rodadas, 30%, 70/15/15, ◉1.000 + 10 itens, listas de nomes), `js/texts/minifac-texts.js` (nomes por partes; ~60 de mini-facção e ~60 de bando; sem repetir no mundo). Ficha por tile guarda mini-facção (nome, bandeira, personalidade, requisito); `SAVE_VERSION` +1. Posse do POI segue o tile (regra 4). Cenários em `MUNDO_SCN`.
## Prompt de abertura
`Leia docs/briefs/17_batalhoes-passagens-minifaccoes/T3-minifaccao-e-pois.md e a feature 17 e execute.`
