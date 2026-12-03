# Tarefa T1: bandos soltos e tiles dominados

**Feature:** `docs/features/14_raids-e-bandidos.md` (regras 1 a 4 e 13, atalho "bandidos dominam o tile")
**Objetivo (1 frase):** o mundo novo começa com a maioria dos tiles livres dominados por bandidos, e os poucos bandos que andam vão atrás de caravana, vila e cidade (ainda sem raid nem saque).
**Estado:** testada na tela (2026-12-03)

## Para quem não lê código
**O que muda no jogo:** ao abrir o mapa mundi, a maior parte dos tiles que não são de ninguém aparece como território de bandidos (cor deles no marcador). Alguns bandos andam pelas trilhas: cada um dá um passo por ação rumo ao alvo mais perto (caravana, depois vila, depois cidade; empate sorteia). Bandos novos reaparecem de vez em quando em tiles neutros ou abandonados (menos nos seus), nunca no prédio principal, sem aviso. No modo criativo, o menu do tile ganha "Bandidos dominam o tile".

**Onde ver:** `?mundo=1&auto=1&mute=1&seed=11`, tecla J (mapa mundi); cenários novos na galeria `cenarios-mundo.html`.

**Como testar na tela:**
1. Abra o mapa mundi com a semente 11. A maioria dos tiles com prédio principal e sem dono mostra a cor dos bandidos; tiles de passagem (sem prédio principal) ficam sem dono.
2. Encerre o turno várias vezes. Os bandos andam um passo por ação, na direção de caravana, vila ou cidade, e não vagam sem rumo quando há alvo.
3. No modo criativo, clique com o botão direito num tile neutro > "Bandidos dominam o tile". O marcador muda para bandidos e entrar nele mostra o POI principal com bandidos.
4. Entre num tile dominado com batalhão: acontece o mesmo que hoje com bandos (Choque se há bando andando; o Ataque ao prédio principal é a T3).

**Sinais de erro:** todos os tiles dominados (nenhum neutro), nenhum tile dominado, bandos parados para sempre, bando entrando em tile do mar, bando aparecendo em cima do prédio principal, jogo mais lento ao encerrar o turno.

**O que a IA confere sozinha:**
- `node tests/macro/raid.js` (novo, parte de bandos): confere a proporção inicial de tiles dominados, que passagem nunca tem dono, a escolha do alvo (mais perto, empate caravana/vila/cidade) e o reaparecimento sem cair no POI principal.
- `node tests/macro/worldturn.js`, `caravana.js`, `toll.js`, `tileecon.js`: conferem que o resto do mapa mundi não quebrou.
- `node tests/smoke.js`: o jogo abre sem erro.

## Ler só isto
- Este briefing.
- `docs/MAPA.md`, seções "Etapa 8.4", "Etapa 8.5" e "Etapa 8.6".
- `docs/features/14_raids-e-bandidos.md`, regras 1 a 4 e 13.

## Não ler
- Documentos de fase inteiros, `5_mapa-mundi.md`, `13_*`, outros briefings.
- `raids.js` (mundo antigo): não mexer.

## Arquivos e funções
- `js/macro/wtraid.js` (novo): tile dominado, escolha de alvo, reaparecimento. Faz: decide para onde cada bando anda e onde nascem bandidos.
- `js/macro/worldturn.js`, `wtInit` (linha ~64) e `wtNpcStep` (linha ~144): chamam o novo arquivo (início do mundo e passo dos bandos). Faz: cria e move os bandos.
- `js/macro/tileecon.js`, `wtOwnerOf`/`wtAnnex` (linhas ~8 e ~12): ganha o atalho de dominar tile. Faz: guarda de quem é cada tile.
- `js/modifiers/raid-modifiers.js`: novos `RAID_START_FRAC` (fração inicial dominada, padrão 0,6), `RAID_RESPAWN_NEUTRAL`, `RAID_RESPAWN_OWNED` (chances por rodada, padrão 0,15 e 0,05). Controla: quantos tiles começam dominados e com que frequência bandidos reaparecem.
- `js/modifiers/worldturn-modifiers.js`: `WT.bandits` passa a valer só para bandos que andam (padrão 3, sem mudar).
- `js/ui/mundo3d.js`/`mundoturno.js`: cor do marcador e item "Bandidos dominam o tile" no menu criativo. Faz: mostra e permite testar.
- `js/ui/mundoscn.js`: cenários `bandidos-inicio`, `bandidos-dominar`.
- `tests/macro/raid.js` (novo).

## Premissas
- Só tile com POI principal pode ser dominado; passagem não tem dono (2026-12-03). Os números 0,6 e as chances de reaparecer são provisórios para calibrar na etapa 11.
- Domínio de tile = dono "bandit" na ficha do tile; a guarnição já nasce do dono (8.5).

## Fora do escopo
- Raids, saque, humor, aviso (T2); Ataque ao prédio principal e POI de saída (T3).
- Mundo antigo e `raids.js`.

## Notificações novas
- Nenhuma. O reaparecimento é silencioso.

## Testes automáticos
1. `node tests/macro/raid.js` (todos OK)
2. `cd tests && node macro/worldturn.js && node macro/caravana.js && node macro/toll.js && node macro/tileecon.js` (todos OK)
3. `node tests/smoke.js` (OK)

## Critério de pronto
- [x] Testes automáticos passam.
- [x] Passos na tela passam (confirmados pelo usuário).
- [x] Jogo padrão (sem `?mundo=1`) continua igual.
- [x] Só os arquivos da lista foram alterados.
- [x] Se o save mudou: `SAVE_VERSION` +1 e passo em `migrateSave` (esta tarefa tenta não mudar o save).

## Ao terminar
- Atualizar a linha da T1 no resumo e o estado acima; `docs/MAPA.md` (seção "Etapa 8.7"); resumo para o usuário; rodar `/fechar-tarefa`.

## Resumo para o usuário
Ao abrir o mapa mundi, a maioria dos tiles livres com prédio principal começa dos bandidos (cor preto-azulada, só deles), e poucos bandos andam um passo por ação rumo a caravana, vila ou cidade. Bandos novos reaparecem em silêncio. No modo criativo, o menu do tile ganha "Bandidos dominam o tile". O bandido no mapa usa o mesmo visual do bandido do jogo. Ver nos cenários 1 e 2 de `cenarios-mundo.html` (agora numerada, sem fotos). Testado por números e confirmado na tela. Fora do escopo: fortalezas de pedágio ficam fora do domínio inicial; bando ao lado de vila/cidade espera (raid é da T2).

## Pendências encontradas
- Nenhuma.

## Prompt de abertura
`Leia docs/briefs/14_raids-e-bandidos/T1-bandos-e-tiles-dominados.md e execute. Só mexa nos arquivos listados.`
