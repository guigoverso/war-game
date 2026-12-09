# Feature 16: rebelião e dungeons no mundo de tiles (etapa 8.9)

**Status:** V1 entregue (2026-12-09), aguardando teste do usuário
**Branch:** `etapa-8-9`
**Tipo:** feature (etapa 8.9 do plano do mapa mundi; fica atrás de `?mundo=1`)

## Objetivo
A cidade do jogador se rebela quando o humor do tile chega ao fundo, e o jogador a retoma num Ataque no tile; a cidade não retomada vira facção nova ou é anexada. As dungeons achadas pela torre ganham portal dentro do tile.

## Critério de sucesso
- [x] Humor -4 numa cidade sua (não capital) abre a rebelião: tile rebelde, chamas, ícone de punho no mapa mundi, cartão no turno do Líder.
- [x] Lutar = Ataque no prédio principal da cidade; rebeldes passam de 30; vencer devolve o tile.
- [x] Perder, ignorar ou reconhecer = facção nova ou anexada; o tile deixa de ser seu.
- [x] Tile com dungeon achada tem um portal; entrar não gasta ação; não se encerra o turno lá dentro.
- [x] Marca da dungeon no mapa mundi, minimapa e Mapa M; portal dourado só por evento.
- [x] Jogo padrão intacto; `node tests/smoke.js` OK; `SAVE_VERSION` 34.

## Regras
1. Gatilho: humor do tile = `RAID_MOOD_MIN` (-4) no fim da rodada; capital e vila não se rebelam; uma rebelião por vez; folga entre rebeliões.
2. A cidade arde 2 rodadas (visual da raid). O tile fica "rebelde" (neutro no mapa); caravanas e missões do tile caem.
3. Cartão do Líder: **A) Lutar** (Ataque no prédio principal, soldados de um POI seu, rebeldes sem teto de 30) ou **B) Reconhecer a independência** (as outras cidades ficam mais descontentes).
4. Sem luta, resolve por sorteio na rodada seguinte (50% base + apoio).
5. Vitória: tile do jogador, humor -1, folga de rebelião. Derrota: facção nova (cor e bandeira livres) ou anexada por quem apoiou (60%).
6. Ícone no mapa mundi: **punho erguido dentro de um círculo preenchido com a cor que a facção rebelde escolheu** (usuário, 2026-12-09), com as chamas por baixo.
7. Dungeon: um portal no tile marcado (espaço à parte como hoje); entrar/sair sem ação; sem fim de turno dentro; a dungeon só some depois que o jogador sai; marca também no minimapa e no Mapa M; portal dourado só por evento, fora de tile de ruína.
8. Rebelião de cidade NPC fica para a 8.10 (NPC ainda não tem dono de tile).

## Decisões tomadas
- 2026-12-09: briefing único aprovado (rebelião só do jogador agora; NPC na 8.10; cidade vizinha além da borda na 8.11). Decisões de execução em `docs/briefs/16_rebeliao-e-dungeons-no-tile/decisoes.md`.

## Fora do escopo
- Rebelião de NPC (gatilho e batalha), guerra, espiões, cidade vizinha além da borda, `tcBridge` com ramos.

## Riscos
- `rebellion.js`/`rebmine.js` são presos a `WORLD.cities` e à batalha de ondas: o caminho do mundo novo é isolado, o antigo não muda.
- O Ataque reaproveita `tilebattle.js`/`battle.js` (8.7): rodar `tests/mundo87.js`.

## Tarefas
| # | Tarefa | Modelo / effort | Paralela com | Estado |
|---|---|---|---|---|
| T1 | Rebelião por tile (motor, cartão, consequências, ícone) | opus / alto | T2 | feita (2026-12-09) |
| T2 | Dungeon no tile (portal, entrar/sair, sem fim de turno, marcas) | sonnet / médio | T1 | feita (2026-12-09) |
| T3 | Ataque da rebelião, save 34, cenários, testes, docs | opus / alto | nenhuma | feita (2026-12-09) |

## Arquivos previstos
`js/rebellion.js`, `js/local/rebmine.js`, `js/macro/wtraid.js`, `js/local/tilebattle.js`, `js/local/dungeon.js`, `js/macro/toll.js`, `js/ui/mundo3d.js`, `js/ui/mundoturno.js`, `js/ui/mundoscn.js`, `js/modifiers/rebel-modifiers.js` (novo), `js/texts/rebel-texts.js` (novo), `js/texts/dungeon-texts.js` (novo), `js/core/save.js`, `js/core/state.js`.
