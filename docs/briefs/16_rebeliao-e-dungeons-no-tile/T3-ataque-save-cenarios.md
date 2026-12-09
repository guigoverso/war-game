# Tarefa T3: Ataque, save, cenários e fechamento

**Feature:** `docs/features/16_rebeliao-e-dungeons-no-tile.md`
**Objetivo (1 frase):** lutar contra a rebelião é um Ataque no prédio principal; SAVE_VERSION 34; cenários na galeria; testes e docs fechados.
**Estado:** feita e verificada (2026-12-09; Playwright mundo89.js todo OK)
**Modelo:** opus
**Effort:** alto
**Paralela com:** nenhuma (arquivos disjuntos; worktree próprio)

## Para quem não lê código
Ver regras da feature (1 a 8). Como testar: cenários da 8.9 em `cenarios-mundo.html` (criados na T3).

## Ler só isto
- Este briefing, a feature 16 e `docs/MAPA.md` (Etapas 8.5, 8.7 e 8.8).

## Arquivos
js/local/tilebattle.js, js/core/save.js, js/core/state.js, js/ui/mundoscn.js, tests/mundo89.js, tests/cenarios-mundo.js, docs

## Fora do escopo
Rebelião NPC (8.10), cidade vizinha além da borda (8.11), jogo antigo.

## Notificações novas
As aprovadas no briefing único (relatório de início, vitória, cidade perdida, sem luta; toasts da dungeon). Nada além disso.

## Testes automáticos
`node tests/macro/*` relevantes e `node tests/smoke.js`; T3 roda também `tests/mundo87.js` e `tests/mundo89.js`.

## Critério de pronto
- [ ] Testes passam. - [ ] Jogo padrão igual. - [ ] Decisões em `decisoes.md`.

## Prompt de abertura
`Leia docs/briefs/16_rebeliao-e-dungeons-no-tile/T3-ataque-save-cenarios.md e execute. Só mexa nos arquivos listados. Registre decisões em docs/briefs/16_rebeliao-e-dungeons-no-tile/decisoes.md.`
