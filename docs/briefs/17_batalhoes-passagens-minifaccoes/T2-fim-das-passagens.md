# Tarefa T2: fim dos tiles de passagem

**Feature:** `docs/features/17_batalhoes-passagens-minifaccoes.md` (regra 2)
**Objetivo:** não existe mais tile `passagem` no mundo novo; todo tile de terra tem tema e POI principal.
**Estado:** feita (2026-12-13; decisões T2-1 a T2-4 em `decisoes.md`)
**Modelo:** sonnet. **Effort:** médio. **Paralela com:** T1 (worktree próprio; não toque em `book.js`, `worldturn.js` nem batalhões).

## O que muda no jogo
- `js/macro/graph.js` (~linha 250, `if (!n.tema) n.tema = 'passagem'` e ~313-321): o tile sem tema passa a receber um tema de recurso (fazenda, mina, serraria, animais), ruína ou fortaleza, pelo terreno e sem estourar as cotas (ruína 1 a 2, fortaleza 2 a 3). Determinístico pela semente. Cuidado com as rotas de caravana (a passagem ficava fora delas) e com `wtMsPoiTile`, `wtDominable` (`wtraid.js`), `mundoMainOwner`/`TOLL` (`poisite.js`), `tilename.js`, `tile.js`, `tilecompose.js`, `mapwin.js`: tire as referências a `'passagem'`.
- Sai a opção "proporção de temáticos x passagem" da criação do mundo (e o número em `map-modifiers.js`); mantenha `tileThemedPct` só se ainda servir ao gerador sem grafo (cenários antigos); documente.
- Saves do mundo novo com grafo que já tenha `tema:'passagem'`: converter ao carregar (mesma regra determinística) sem quebrar. Coordenar `SAVE_VERSION`: a T1 usa 35; se você precisar subir, use 36 e deixe um passo `if(d.v<36)` em `migrateSave`.
- Mundo antigo (sem `?mundo=1`) intocado.

## Ler só isto
Este briefing; `docs/MAPA.md` (graph/grafo, tema de tile); `docs/features/8_tiles-e-vilas.md` seções de temas e proporção (só leitura, não edite regras fechadas além de anotar a mudança no fim com a data 2026-12-13); os arquivos acima.

## Não ler
`book.js`, batalhões, missões, POIs de bandidos (T1/T3).

## Notificações novas
Nenhuma.

## Testes
`cd tests && node macro/run.js` (ou o teste do grafo), `node macro/worldturn.js`, `node macro/raid.js`, `node tests/smoke.js`; teste Node novo: nenhum nó de terra com tema 'passagem' em várias sementes e tamanhos, cotas respeitadas. Navegador: `?mundo=1&seed=11`, abrir o mapa mundi e conferir que todo tile tem POI principal. Cenário em `MUNDO_SCN` (`mundoscn.js`) e `cenarios-mundo.html`.

## Critério de pronto
- [ ] Testes passam; jogo padrão (sem `?mundo=1`) igual; LF; `docs/MAPA.md` e linha da tarefa atualizados; `/fechar-tarefa`; decisões em `decisoes.md`.

## Prompt de abertura
`Leia docs/briefs/17_batalhoes-passagens-minifaccoes/T2-fim-das-passagens.md e execute. Só mexa nos arquivos listados. Registre decisões em docs/briefs/17_batalhoes-passagens-minifaccoes/decisoes.md.`
