# Tarefa T3: mini-facção local e POIs de bandidos que mudam

**Feature:** `docs/features/17_batalhoes-passagens-minifaccoes.md` (regras 3, 4, 5 e 6, só a escolha da personalidade)
**Estado:** feita (2026-12-13; decisões T3-1 a T3-9 em decisoes.md). **Modelo:** opus. **Effort:** alto. **Paralela com:** nenhuma.
Briefing completo será detalhado ao começar, a partir da feature (regras 3 a 6). Novos: `js/macro/minifac.js`, `js/modifiers/minifac-modifiers.js` (números: 30-70%, 50%, 2-5 rodadas, 30%, 70/15/15, ◉1.000 + 10 itens, listas de nomes), `js/texts/minifac-texts.js` (nomes por partes; ~60 de mini-facção e ~60 de bando; sem repetir no mundo). Ficha por tile guarda mini-facção (nome, bandeira, personalidade, requisito); `SAVE_VERSION` +1. Posse do POI segue o tile (regra 4). Cenários em `MUNDO_SCN`.
## Pontos de partida (T1 e T2 já estão na branch; `SAVE_VERSION` está em 35, esta tarefa sobe para 36)
- Dono do tile e do POI: `tileOwner`/`tileOwnerSet` (`macro/tilestate.js`), `wtOwnerOf` (`macro/tileecon.js`), `mundoMainOwner`/`poiTileSync` (`local/poisite.js`), `poiSetOwner` (`local/pois.js`). Hoje cada POI tem dono próprio (8.5); a regra 4 da feature manda o POI seguir o dono do tile (tile de bandidos -> mini-facção).
- Bandidos nos POIs/tiles: `wtDominate`, `wtDominable`, `wtBanditsRespawn` (`macro/wtraid.js`); limpar POI de bandidos no mundo novo: `poigame.js` (~linha 92, torna o POI seu na hora: tirar isso, o cartão de anexar é da T4); missões "limpar POI": `wtmission.js`/`missions.js` (8.8).
- Cores/bandeiras: `FAC_COLORS`, `FAC_FLAGS`, `facPresetPx` (`factions.js`); a bandeira da mini-facção usa fundo creme e a dos bandidos fundo preto, com emblema em tom apagado (nenhuma facção usa branco ou preto).
- Não implemente conversa, guerra declarada, tributo, missões, cartão nem ressentimento: é a T4. Deixe a ficha da mini-facção com `req` (luta, tributo ou favores) e `pers` já sorteados para a T4 usar.
- Textos: nomes em `js/texts/minifac-texts.js` por partes (~60 de mini-facção, ~60 de bando), sem repetir no mundo até a lista acabar; o resto de `docs/briefs/17_batalhoes-passagens-minifaccoes/textos.md` é da T4.
- Atenção: os testes `tests/macro/raid.js`, `missao.js`, `tileecon.js`, `toll.js` e `tests/mundo8*.js` (Playwright, se disponível) cobrem a posse de POI; rode todos. O `grafo.js` falha só no cheque de tempo nesta máquina (já falhava antes).

## Prompt de abertura
`Leia docs/briefs/17_batalhoes-passagens-minifaccoes/T3-minifaccao-e-pois.md e a feature 17 e execute.`
