# Feature 15: Missões no mundo de tiles (etapa 8.8)

> Resumo da feature. Uma página. Ficha de origem: `docs/features/6_plano-mapa-mundi/fichas/8.8-missoes.md`. Regras fonte: doc 13, seção E1; rodada 16 de `5_mapa-mundi.md`.

**Status:** concluída (2026-12-09)
**Branch:** `mapa-mundi-update`
**Tipo:** feature (tudo atrás de `?mundo=1`; o jogo antigo não muda)

## Objetivo
No mundo novo, as missões passam a funcionar sobre tiles: o jogador pega missões na prefeitura de cidade ou vila, viaja pelo mapa mundi gastando ações, entra no tile do destino e cumpre a missão dentro do prazo em rodadas.

## Critério de sucesso
- [x] Prefeitura de cidade e de vila mostram o quadro do **próprio tile** (sem misturar com outros tiles).
- [x] Aceitar uma missão marca o tile alvo no mapa mundi; o prazo em rodadas aparece e vence de verdade.
- [x] Entrega: entrar no tile destino e falar com o NPC que recebe (prefeitura em cidade/vila; chefe do prédio principal em tile de POI) cumpre a missão.
- [x] Missão de matilha: ícone 3D da espécie no tile alvo; entrar no tile faz a matilha aparecer; eliminar todos cumpre a missão.
- [x] Missão "limpar POI tomado por bandidos" cumpre ao vencer o Ataque; se não houver POI de bandidos, o jogo toma um em silêncio.
- [x] Salvar e carregar (dentro e fora do tile) mantêm quadro, missões aceitas, prazos e ícones.
- [x] `node tests/smoke.js` e `node tests/macro/*` OK; jogo antigo (sem `?mundo=1`) igual.

## Regras
1. O quadro fica na prefeitura de cidade e de vila; é guardado **por tile** e renova a cada rodada. Cidade: nível × 2 missões (como hoje). Vila: no máximo 3, só do próprio tile e sem entrega.
2. Toda missão tem **prazo em rodadas**, proporcional à distância em tiles (mínimo 2); número num modificador novo.
3. Viajar gasta as ações normais; a missão é cumprida no turno do Comandante.
4. **Entrega:** destino = cidade, vila ou tile com POI principal **que não esteja dominado por bandidos**. Entregar = entrar no tile e ir até o NPC que recebe: a prefeitura em cidade/vila; em tile de POI, o NPC do prédio principal (chefe da serraria, dono da fazenda etc.).
5. **Recurso:** levar itens da bolsa à prefeitura da cidade que pediu.
6. **Matilha:** o jogo escolhe um tile de terra (fora cidade e vila) e, quando a missão é a **ativa**, põe nele um **ícone 3D da espécie sorteada** no mapa mundi (lobo, urso, aranha, javali, escorpião); com duas matilhas no mesmo tile, só aparece o bicho da ativa. Os animais **tomam um POI secundário** do tile (nunca o principal; os bandidos dele saem) e o jogador vai até lá limpar; eliminar todos cumpre e o POI passa a ser dele. Sem POI secundário, a matilha aparece perto do jogador. O ícone some ao cumprir, falhar ou vencer o prazo. Sair do tile no meio da luta não cancela. A cidade também oferece matilha.
7. **Limpar POI de bandidos:** alvo = tile com POI principal dominado por bandidos (no seu território ou, quando houver, de outra facção); cumpre ao vencer o Ataque que retoma o tile. Sem tile assim, o jogo toma um POI em silêncio e usa esse.
8. **Prazo vencido** (cidade ou vila): a missão some, sem multa, com uma linha no relatório da rodada.
9. Missões de **facção** e **relação** ficam preparadas no código mas só ligam na 8.10 (NPCs ainda não têm tiles). **Relíquia de dungeon** espera a 8.9.
10. Notificações: **nenhuma nova**. Toasts e linhas do relatório que já existem passam a citar o nome do tile. Textos das missões novas em `js/texts/mission-texts.js`, em tom de gente falando, redação mostrada antes de criar.

## Decisões tomadas
- 2026-12-08: facção/relação só na 8.10 (usuário aprovou).
- 2026-12-08: em tile de POI a entrega vai a um NPC do prédio principal; tile dominado por bandidos não serve de destino (usuário).
- 2026-12-08: a matilha continua e ganha ícone 3D no tile alvo, de acordo com a espécie da matilha (usuário).
- 2026-12-09: destino de entrega só em tile liberado (cidade, vila ou POI de dono explícito; tile sem dono nasce dos bandidos); o tile alvo é marcado por um pin 3D no mapa mundi e pela estrela do minimapa; quem recebe fica visível fora do portão e é imortal; limpar e matilha também ganham tile marcado (usuário).
- 2026-12-09: "Ver no mapa" do livro leva a câmera do mapa mundi ao tile alvo; o POI tomado pela matilha é um com baú quando há, e o bando é maior (usuário).
- 2026-12-09: só o ícone da missão ativa; os animais tomam um POI secundário do tile e o jogador o limpa (usuário). Limpo, o POI vira do jogador (premissa minha, como limpar bandidos); a cidade também sorteia matilha.
- 2026-12-08: relíquia espera a 8.9; vencer o prazo some sem multa; sem aviso novo (usuário aprovou).
- 2026-12-08 (premissa minha): prazo = distância em tiles, mínimo 2 rodadas; recompensa reaproveita a conta de hoje (recalibrar na etapa 11); vila nunca pede entrega.

## Fora do escopo
- Missões de facção, ganho de relação e limpar POI em território de facção NPC (8.10).
- Relíquia de dungeon (8.9).
- Recalibrar recompensas (etapa 11); fog de guerra (descartado: tudo revelado).

## Riscos
- O destino hoje é "cidade número N do mapa carregado"; vira o id do tile. Esquecer um ponto quebra a entrega ou o marcador.
- O quadro hoje é chaveado por id de cidade, que se repete entre tiles: precisa chavear por tile, senão uma vila herda o quadro da capital.
- A troca de tile recarrega a página: missões e ícones precisam viver só no `STATE`, nunca no mapa carregado.
- NPC receptor em POI: nem todo POI tem um morador no prédio principal; talvez seja preciso criar um (lego `keepers`).
- Mexe no estado salvo: `SAVE_VERSION` 33 e passo `if(d.v<33)` em `migrateSave`.

## Arquivos previstos
- `js/missions.js`: quadro por tile, destino em tile, prazo, tipos; sem sobrescrever outros arquivos.
- `js/quests.js`: pontos de emboscada/matilha ligados ao tile.
- `js/macro/` (novo, p.ex. `wtmission.js`): regra pura de destino, prazo e escolha de tile (teste em Node).
- `js/modifiers/mission-modifiers.js` (novo): prazo, mínimos, limites da vila.
- `js/texts/mission-texts.js` (novo): títulos, descrições e linhas do relatório.
- `js/ui/mundo3d.js`: ícone 3D da matilha e marca do tile alvo.
- `js/ui/mundoscn.js` e `cenarios-mundo.html`: cenários de missão.
- `js/state.js`, `js/save.js`: `SAVE_VERSION` 33 e migração.
- `docs/MAPA.md`, `docs/ESTADO.md`: atualização no fim.

## Tarefas

| # | Tarefa | Depende de | Sessão | Paralela com | Tamanho | Briefing | Estado |
|---|---|---|---|---|---|---|---|
| T1 | Regra e estado: quadro por tile, prazo, destino em tile, escolha do tile alvo, `SAVE_VERSION` 33, teste em Node | - | nova: só precisa do repositório e dos docs, e mexe no estado salvo | nenhuma (T2 e T3 usam o que T1 cria) | M | `docs/briefs/15_missoes-no-mundo-de-tiles/T1-regra-e-estado.md` | testada |
| T2 | Prefeitura e entrega: quadro de cidade e vila por tile, aceitar, NPC que recebe (inclusive em tile de POI), entrega e recurso, prazo no livro, marca do tile alvo no mapa mundi, cenários | T1 | nova: tela e NPC são trabalho grande de ler `poi`/`city`/`book`; contexto limpo | nenhuma (T3 edita `missions.js` e `mundoscn.js` também) | G | `docs/briefs/15_missoes-no-mundo-de-tiles/T2-prefeitura-e-entrega.md` | testada |
| T3 | Matilha e limpar POI: ícone 3D da espécie no tile alvo, matilha aparece ao entrar, missão de limpar POI de bandidos (toma um se faltar), cenários | T1 (T2 recomendado antes) | nova: mexe no mapa mundi 3D e na batalha, assunto diferente da T2 | nenhuma | M | `docs/briefs/15_missoes-no-mundo-de-tiles/T3-matilha-e-limpar-poi.md` | testada |

Sessão: **nova** (contexto limpo) ou **mesma** (passo curto que usa o que acabou de ser lido). Estado: pendente | em andamento | feita | testada.

Ordem: T1 -> T2 -> T3. T2 e T3 não rodam em paralelo porque editam os mesmos arquivos (`missions.js`, `mundoscn.js`).
