# Tarefa T1: regra e estado das missões por tile

**Feature:** `docs/features/15_missoes-no-mundo-de-tiles.md` (regras 1, 2, 3, 4, 8 e 9)
**Objetivo (1 frase):** as missões deixam de apontar para "cidade número N" e passam a apontar para tiles do grafo, com quadro por tile, prazo em rodadas e escolha do tile alvo, tudo salvo no jogo e testado em Node.
**Estado:** testada na tela (2026-12-08)

## Para quem não lê código
**O que muda no jogo:** quase nada ainda aparece na tela (a tela é a T2). Por baixo: o quadro de cada cidade e vila passa a ser separado por tile, cada missão ganha um tile de destino e um prazo em rodadas, e missão vencida some sem multa com uma linha no relatório da rodada.

**Onde ver:** só pelo teste automático e, no navegador, pelo console (`STATE.ms`) com `?mundo=1&auto=1&mute=1&seed=11`. A tela chega na T2.

**Como testar na tela:**
1. Abra `?mundo=1&auto=1&mute=1&seed=11`, entre na prefeitura da capital e abra o quadro. Deve abrir sem erro (a tela pode seguir como estava).
2. Salve e carregue o jogo. Deve carregar sem erro, e um save antigo (versão 32) também.
3. Jogo antigo (`?auto=1&mute=1&seed=11`): quadro e entrega funcionam como antes.

**Sinais de erro:** console com erro ao abrir a prefeitura, quadro da vila igual ao da capital, save antigo que não carrega, jogo antigo com missão quebrada.

**O que a IA confere sozinha:**
- `node tests/macro/missao.js` (novo): o quadro é guardado por tile; vila tem no máximo 3 missões e nenhuma de entrega; o destino de entrega nunca é tile dominado por bandidos; o prazo cresce com a distância e nunca é menor que o mínimo; missão vencida some sem multa e gera uma linha de relatório; a escolha do tile da matilha cai só em terra.
- `node tests/macro/*` e `node tests/smoke.js`: nada quebrou.

## Ler só isto
- Este briefing.
- `docs/MAPA.md`, seções de `missions`, "Etapa 8.4" (dono do tile), "Etapa 8.7" (`wtDominable`, bandidos).
- `docs/features/15_*`, regras 1 a 4, 8 e 9.

## Não ler
- `5_mapa-mundi.md`, documentos de fase, `raids.js`, outros briefings.

## Arquivos e funções
- `js/macro/wtmission.js` (novo, sem Three.js nem DOM): `wtMsDest` (escolhe tile de destino válido), `wtMsDeadline` (prazo por distância), `wtMsPackTile` (tile de terra da matilha), `wtMsBandTiles` (tiles dominados por bandidos). Faz: as regras puras das missões, testáveis em Node.
- `js/missions.js`, `msBoard`/`msGenCity`/`msGenFac`/`msRoundEnd`/`msNormalize`: quadro chaveado por tile (`STATE.ms.city['w'+id]`), missão com `destTile` e `due` (rodada limite), vencer o prazo remove sem multa. Faz: o coração do quadro. Só no mundo novo (`mapMundoOn()`); o ramo antigo fica como está. Tipos camp/hostage ficam só no jogo antigo; no novo viram `clean` (T3).
- `js/state.js` (ou onde estiver `SAVE_VERSION`): sobe para 33. `js/save.js`, `migrateSave`: passo `if(d.v<33)` que acrescenta `due`/`destTile` vazios. Faz: saves antigos continuam abrindo.
- `js/modifiers/mission-modifiers.js` (novo): `MS_DEADLINE_MIN` 2, `MS_DEADLINE_PER_TILE` (rodadas por tile de distância, a definir na sessão e documentar), `MS_VILA_MAX` 3, `MS_TYPES_CITY`, `MS_TYPES_VILA`. Controla: prazo e limites. Linha `<script>` no `index.html` junto dos outros modificadores.
- `js/texts/mission-texts.js` (novo): só a linha do relatório "missão vencida" (a aprovar). Linha `<script>` no `index.html`.
- `tests/macro/missao.js` (novo) e entrada em `tests/macro/run.js` se houver lista.
- `docs/MAPA.md`: seção da 8.8 (T1).

## Premissas
- Prazo = distância em tiles (caminho do grafo) vezes o fator do modificador, no mínimo 2 rodadas (2026-12-08).
- Destino de entrega: cidade, vila ou tile com POI principal não dominado por bandidos; vila nunca pede entrega (2026-12-08).
- Facção, relação e relíquia ficam fora; o código só não deve quebrar o que já existe (2026-12-08).
- Recompensa reaproveita a conta de hoje.

## Fora do escopo
- Qualquer tela (T2), NPC receptor (T2), ícone 3D e matilha (T3), limpar POI (T3).
- Mudar o jogo antigo.

## Notificações novas
- Nenhuma nova. Só a linha do relatório da rodada para missão vencida, com redação a aprovar antes de criar. Rascunho: "O prazo de «{missão}» passou; ninguém mais esperava por isso."

## Testes automáticos
1. `cd tests && node macro/missao.js` (OK)
2. `node macro/worldturn.js && node macro/raid.js && node macro/tileecon.js` (OK)
3. `node tests/smoke.js` (OK)

## Critério de pronto
- [x] Testes automáticos passam.
- [x] Passos na tela passam (confirmados pelo usuário).
- [x] Jogo padrão (sem `?mundo=1`) continua igual.
- [x] Só os arquivos da lista foram alterados.
- [x] `SAVE_VERSION` 33 com migração e `git diff --stat` só com as linhas mudadas (LF).

## Ao terminar
- Atualizar a linha da T1 no resumo da feature e o estado acima.
- Atualizar `docs/MAPA.md` e criar a seção da 8.8.
- Escrever o "Resumo para o usuário".
- Rodar `/fechar-tarefa`.

## Resumo para o usuário
Quadro por tile, prazo, destino de entrega fora de bandidos e save 33 prontos e testados em Node (`node tests/macro/missao.js`, demais testes macro e `tests/smoke.js` OK). Nada novo aparece na tela ainda (T2).

## Pendências encontradas
- `MS_DEADLINE_PER_TILE` ficou 1 (1 rodada por tile, mínimo 2); a etapa 11 calibra.
- Nenhuma. Arquivos além da lista: `save.js`, `state.js` e `MAPA.md` (pedidos no briefing). Textos de cartão `txtMsClean*` e `txtMsDeliveryTile` criados na sessão.

## Prompt de abertura
`Leia docs/briefs/15_missoes-no-mundo-de-tiles/T1-regra-e-estado.md e execute. Só mexa nos arquivos listados.`
