# Tarefa T1: Rebelião por tile

**Feature:** `docs/features/16_rebeliao-e-dungeons-no-tile.md`
**Objetivo (1 frase):** a cidade sua com humor -4 se rebela no tile, arde e mostra o punho erguido em círculo colorido; as consequências (vencer, perder, reconhecer, ignorar) valem no grafo.
**Estado:** feita e verificada (2026-12-09; punho conferido no navegador; falta só o visual dentro do tile, na T3)
**Modelo:** opus
**Effort:** alto
**Paralela com:** T2 (arquivos disjuntos; worktree próprio)

## Para quem não lê código
Ver regras da feature (1 a 8). Como testar: cenários da 8.9 em `cenarios-mundo.html` (criados na T3).

## Ler só isto
- Este briefing, a feature 16 e `docs/MAPA.md` (Etapas 8.5, 8.7 e 8.8).

## Arquivos
js/rebellion.js, js/local/rebmine.js, js/macro/wtraid.js (rebelião), js/ui/mundo3d.js e js/ui/mundoturno.js (ícone), rebel-modifiers.js, rebel-texts.js, tests/macro/rebelioes.js

## Fora do escopo
Rebelião NPC (8.10), cidade vizinha além da borda (8.11), jogo antigo.

## Notificações novas
As aprovadas no briefing único (relatório de início, vitória, cidade perdida, sem luta; toasts da dungeon). Nada além disso.

## Testes automáticos
`node tests/macro/*` relevantes e `node tests/smoke.js`; T3 roda também `tests/mundo87.js` e `tests/mundo89.js`.

## Critério de pronto
- [ ] Testes passam. - [ ] Jogo padrão igual. - [ ] Decisões em `decisoes.md`.

## Prompt de abertura
`Leia docs/briefs/16_rebeliao-e-dungeons-no-tile/T1-rebeliao-por-tile.md e execute. Só mexa nos arquivos listados. Registre decisões em docs/briefs/16_rebeliao-e-dungeons-no-tile/decisoes.md.`
