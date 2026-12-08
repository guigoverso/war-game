# Tarefa T3: limpar o tile, POI de saída e cenários

**Feature:** `docs/features/14_raids-e-bandidos.md` (regras 7 e 11 e o texto de reconquista)
**Objetivo (1 frase):** o jogador retoma um tile de bandidos vencendo o Ataque no POI principal, com soldados saindo de um POI seu, e todos os cenários da 8.7 estão na galeria.
**Estado:** testada na tela (2026-12-08)

## Para quem não lê código
**O que muda no jogo:** entrar num tile dominado por bandidos e atacar o POI principal começa o Ataque. Os soldados saem de um POI seu no tile; se você não tem nenhum, o jogo conquista um sozinho (sem mensagem). Ao vencer, o tile é seu, o POI que os bandidos usavam também é limpo e os POIs secundários seguem com bandidos. Fugir só pausa a batalha, sem perda além dos mortos. O relatório diz "{tile} foi reconquistado." Tile de raid tomado (vila ou tile seu) também se retoma assim.

**Onde ver:** cenários `tile-dominado`, `reconquista`, `raid-tile-tomado` em `cenarios-mundo.html`.

**Como testar na tela:**
1. Cenário "tile dominado": entre no tile, vá ao POI principal e ataque. Os soldados saem de um POI seu (ou de um conquistado sozinho). Vença: o tile vira seu, o marcador muda, o relatório mostra "{tile} foi reconquistado.".
2. Refaça e fuja no meio: a batalha pausa, nada de mensagem de derrota e só os mortos contam.
3. Confira que os POIs secundários continuam com bandidos e não disparam a batalha por raio.
4. Cenário "raid-tile-tomado": uma raid tomou um tile seu; retome-o pelo mesmo caminho.
5. Abra a galeria e confira que todos os cenários da 8.7 (T1 a T3) carregam.

**Sinais de erro:** soldados nascendo longe, vitória que não troca o dono, POI principal sem bandidos depois da raid, mensagem de derrota ao fugir, POIs secundários limpos sem luta.

**O que a IA confere sozinha:**
- `node tests/macro/raid.js` (parte de retomada): dono muda ao vencer, POI de saída automático, secundários intactos.
- `node tests/mundo87.js` (Playwright, novo): abre os cenários da 8.7 sem erro.
- `node tests/macro/*` e `node tests/smoke.js`: nada quebrou.

## Ler só isto
- Este briefing; `docs/MAPA.md` seções "Etapa 8.3", "Etapa 8.5" e a 8.7; `docs/features/14_*`, regras 7 e 11.

## Não ler
- `5_mapa-mundi.md`, documentos de fase, `raids.js`.

## Arquivos e funções
- `js/local/tilebattle.js`, `tbStart`/`tbPoiOpts`/`tbEnd`: Ataque ao POI principal de tile de bandidos, POI de saída, dono ao vencer. Faz: a batalha de retomada.
- `js/macro/tileecon.js`, `js/macro/tilestate.js`: dono volta ao jogador e limpa POIs usados. Faz: troca de dono.
- `js/macro/wtraid.js`: retomada de tile tomado por raid. Faz: ligação entre raid e retomada.
- `js/texts/raid-texts.js`: texto "{tile} foi reconquistado." (aprovado).
- `js/modifiers/raid-modifiers.js`: nada novo esperado.
- `js/ui/mundoscn.js`, `tests/cenarios-mundo.js`, `cenarios-mundo.html`: cenários da 8.7 e galeria regerada. `tests/mundo87.js` (novo).

## Premissas
- A fuga do Ataque é só pausa, sem derrota (C3). O POI de saída automático é silencioso (2026-12-03).

## Fora do escopo
- Missão de limpar POIs (8.8); batalha de Defesa e raid (T2); `raids.js`.

## Notificações novas
- Nenhuma além do texto de reconquista no relatório (aprovado).

## Testes automáticos
1. `node tests/macro/raid.js`; `node tests/mundo87.js` (OK)
2. `cd tests && node macro/worldturn.js && node macro/caravana.js && node macro/toll.js && node macro/tileecon.js` (OK)
3. `node tests/smoke.js` (OK)

## Critério de pronto
- [x] Testes automáticos passam.
- [x] Passos na tela passam (confirmados pelo usuário).
- [x] Jogo padrão continua igual.
- [x] Só os arquivos da lista foram alterados (exceções registradas em Pendências).
- [x] Cenários da 8.7 na galeria; links citados no fim da sessão.

## Ao terminar
- Atualizar resumo, `README.md` do plano (linha 8.7 e histórico), `docs/MAPA.md`, `docs/ESTADO.md`; `/fechar-tarefa`.

## Resumo para o usuário
Num tile dominado por bandidos, chegar ao prédio principal com soldados começa o Ataque; eles saem de um POI seu (ou de um tomado em silêncio). Vencer devolve o tile, com "{tile} foi reconquistado." no relatório; os POIs que mandaram reforço ficam seus e os outros seguem com bandidos. Fugir só pausa, e tile tomado por raid se retoma igual. Cenários 34, 35 e 36 na galeria. Testado no navegador (retomar, fugir, raid, defesa) e confirmado na tela pelo usuário. Reforços lentos ou presos foram corrigidos (vale para todo Ataque).

## Pendências encontradas
- Arquivos fora da lista: `js/core/game.js` (chamada de `tbRetakeTick` no laço), `js/local/battle.js` e `js/modifiers/battle-modifiers.js` (`foeFar`, correção de reforços lentos/presos).
- `node tests/mundo83.js invasao` falha em "vencer conquista o POI principal" (dono `free`); já falhava antes da T3 (confirmado com `git stash`).
- Um reforço em retorno pode parar a ~35 blocos do alvo; fica ao alcance do jogador.

## Prompt de abertura
`Leia docs/briefs/14_raids-e-bandidos/T3-limpar-tile-e-cenarios.md e execute. Só mexa nos arquivos listados.`
