# Tarefa T2: Dungeon no tile

**Feature:** `docs/features/16_rebeliao-e-dungeons-no-tile.md`
**Objetivo (1 frase):** o tile marcado pela torre tem um portal; entrar e sair não gasta ação; não se encerra o turno dentro; a marca aparece no minimapa e no Mapa M; portal dourado só por evento.
**Estado:** feita e verificada (2026-12-09; conferida no navegador: portal, entrar, bloqueio do fim de turno, expiração)
**Modelo:** sonnet
**Effort:** médio
**Paralela com:** T1 (arquivos disjuntos; worktree próprio)

## Para quem não lê código
Ver regras da feature (1 a 8). Como testar: cenários da 8.9 em `cenarios-mundo.html` (criados na T3).

## Ler só isto
- Este briefing, a feature 16 e `docs/MAPA.md` (Etapas 8.5, 8.7 e 8.8).

## Arquivos
js/local/dungeon.js, js/macro/toll.js, js/ui/minimap/Mapa M, js/core/game.js (fim de turno), dungeon-texts.js

## Fora do escopo
Rebelião NPC (8.10), cidade vizinha além da borda (8.11), jogo antigo.

## Notificações novas
As aprovadas no briefing único (relatório de início, vitória, cidade perdida, sem luta; toasts da dungeon). Nada além disso.

## Testes automáticos
`node tests/macro/*` relevantes e `node tests/smoke.js`; T3 roda também `tests/mundo87.js` e `tests/mundo89.js`.

## Critério de pronto
- [ ] Testes passam. - [ ] Jogo padrão igual. - [ ] Decisões em `decisoes.md`.

## Prompt de abertura
`Leia docs/briefs/16_rebeliao-e-dungeons-no-tile/T2-dungeon-no-tile.md e execute. Só mexa nos arquivos listados. Registre decisões em docs/briefs/16_rebeliao-e-dungeons-no-tile/decisoes.md.`
