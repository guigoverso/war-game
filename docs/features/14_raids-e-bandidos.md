# Feature 14: raids e bandidos no mapa mundi (etapa 8.7)

> Ficha de origem: `docs/features/6_plano-mapa-mundi/fichas/8.7-raids-e-bandidos.md`. Regras de base: `13_etapa-8-migracao-mecanicas.md` (C2, C3, B4) e rodada 16 de `5_mapa-mundi.md`.

**Status:** concluída (2026-12-08)
**Branch:** `mapa-mundi-update`
**Tipo:** feature (tudo atrás de `?mundo=1`)

## Objetivo
Os bandidos viram uma ameaça viva no mapa mundi: andam, atacam caravanas, vilas e cidades, tomam tiles, e o jogador intercepta, defende ou retoma.

## Critério de sucesso
- [ ] Ao começar, a maioria dos tiles livres (com POI principal) está dominada por bandidos; poucos bandos andam.
- [ ] Um bando solto vai ao alvo mais perto (caravana, vila, cidade) e ataca.
- [ ] Uma raid (20 a 50) nasce por sorteio ou pela política de raid, chega em 3 a 5 ações e fica 2 a 3 ações no alvo.
- [ ] Cidade saqueada perde 15% a 30% do ouro e dos recursos, cai o humor e fica em chamas por 2 rodadas; vila e tile passam aos bandidos.
- [ ] Vencer o Ataque no POI principal de um tile de bandidos dá o tile ao jogador.
- [ ] Um único aviso por ataque, com botão que mostra o local no mapa mundi.
- [ ] `node tests/smoke.js` e os testes `tests/macro/*` seguem OK; o mundo antigo não muda.

## Regras
1. **Bandos soltos:** 1 passo por ação, rumo ao alvo mais perto; empate: caravana, vila, cidade; depois sorteio.
2. **Início:** a maioria dos tiles não ocupados com POI principal começa dominada por bandidos (dono "bandidos", guarnição no POI principal). Poucos bandos andam.
3. **Passagem** (tile sem POI principal) não tem dono: só bandos que andam; vencer um é Choque, sem mudar dono. Será substituída no futuro (`anotacoes_correcoes.md`).
4. **Reaparecer:** sorteio em tiles neutros/abandonados e, menos, em anexados; nunca no POI principal; sem aviso.
5. **Raid:** 20 a 50 bandidos. Nasce (A) de um bando solto que chega a cidade ou vila (com a força que tem) ou (B) da política de raid, a 3 a 5 tiles do alvo, ou (C) invocada no modo criativo. Chega em 3 a 5 ações e fica 2 a 3 ações no alvo. Sem limite de raids.
6. **Alvos:** cidade, vila, tile e caravana do jogador; cidade ou vila de NPC só com o visual de chamas (sem perdas numéricas até a 8.10).
7. **Batalha:** encontro fora do alvo = Choque; chegam ao alvo com você já lá = Defesa; já saqueando e você chega = Ataque. Na Defesa, fugir é sair do raio (com o aviso): a raid vence na hora, perdem-se só os soldados já mortos. Sem o jogador, resolve por número.
8. **Cidade saqueada:** perde de 15% a 30% do ouro e dos recursos do armazém (sorteio); ouro 0 ou negativo não perde nada; o ouro é único. Não muda de dono. Visual de chamas por 2 rodadas.
9. **Vila e tile** atacados com sucesso passam aos bandidos, sem efeito no humor.
10. **Humor (cidade saqueada), escala Próspero 1, Estável 0, Descontente -1 a -3 (um só estado na tela), Rebelião -4:** saque com batalhão seu tentando defender (inclui fuga) = -1; saque sem batalhão seu = -2; vencer a Defesa = +1; Choque, vila, tile e caravana = 0. Nunca abaixo de -4; a capital para em -3.
11. **Limpar tile** = vencer o Ataque no POI principal (ativo; fugir só pausa, sem perda). O tile passa ao jogador; POIs secundários seguem com bandidos. Os soldados saem de um POI do jogador no tile; se não houver, o jogo conquista um (sem mensagem) e, ao vencer, os POIs usados pelos bandidos são limpos.
12. **Aviso:** só no primeiro contato dos bandidos com algo do jogador, uma vez por ataque, com botão que leva ao local. Nenhum toast novo; o resto vai ao relatório da rodada.
13. **Atalhos criativos** (menu do tile no mapa mundi): "bandidos dominam o tile" e "invocar raid".

## Textos aprovados (2026-12-03)
- Saque: "{cidade} foi saqueada. O povo ainda apaga as chamas e conta o que sumiu."
- Vila tomada: "{vila} caiu. As bandeiras dos bandidos são erguidas na praça."
- Tile tomado: "Os bandidos dominaram {tile}."
- Reconquista: "{tile} foi reconquistado."
- Aviso de ataque: "Bandidos atacam {lugar}!" (a caravana mantém o aviso atual).

## Decisões tomadas

- (2026-12-08, T3) A retomada do tile **não usa o encontro pendente** (`w.enc`): o Ataque começa ao chegar perto do prédio principal (`tbRetakeTick`), então sair do tile é só pausa. "POIs usados" = os POIs de bandidos que mandam reforços (até 3, dentro de `satRange`); viram seus ao vencer. Reforço de Ataque muito longe é trazido a `BATTLE_MOD.foeFar` (70) do alvo e soldado que não se aproxima fica preso e sai (vale para todo Ataque).
- 2026-12-03 (T1): bandidos usam cor própria fora das de facção e o boneco do bandido de acampamento; fortalezas de pedágio ficam fora do domínio inicial; a galeria de cenários é numerada, sem fotos.
- 2026-12-03: raids de 20 a 50 (não 30 a 60); perdas de 15% a 30%, tiradas do bolso do jogador.
- 2026-12-03: a Defesa tem fuga (sair do raio); a raid vence. Ajusta o A5 do doc 13.
- 2026-12-03: premissas: "dos bandidos" na bandeira da vila; vencer o Choque não altera o humor (só a Defesa dá +1); a capital não se rebela (para em -3).

## Fora do escopo
- Raid com perdas numéricas em cidade NPC e bandos de facção NPC (8.10); missão de limpar POI (8.8); rebelião em si (8.9); guerra (etapa 10).
- Substituir os tiles de passagem.

## Riscos
- Mexer no passo dos bandidos pode quebrar `tests/macro/worldturn.js`, `caravana.js`, `toll.js`, `mundo86.js`: rodar sempre, com o smoke.
- Humor de cidade só existe no mapa local carregado: aplicar a queda na ficha da cidade por tile (8.4).
- O mundo antigo (`raids.js`) deve seguir igual.
- Muito bando ao mesmo tempo pode pesar no passo dos NPCs.

## Arquivos previstos
- `js/macro/wtraid.js` (novo): bandos com alvo, raids, saque, domínio de tile; teste em `tests/macro/raid.js`.
- `js/macro/worldturn.js`: passo dos bandidos chama o novo arquivo.
- `js/macro/tilestate.js`, `tileecon.js`: dono "bandidos"; tile tomado e retomado.
- `js/local/tilebattle.js`: Ataque no POI principal e POI de saída.
- `js/modifiers/raid-modifiers.js`, `economy-modifiers.js`: números (tamanho, chegada, permanência, perda, humor, sorteios).
- Textos num arquivo novo (`raid-texts.js`).
- `js/ui/mundoturno.js`, `mundo3d.js`: aviso, botão, chamas, atalhos criativos.
- `js/state.js`, `js/save.js`: `SAVE_VERSION` 32 e `migrateSave`.
- `js/ui/mundoscn.js`, `cenarios-mundo.html`: cenários novos.

## Tarefas

| # | Tarefa | Depende de | Sessão | Paralela com | Tamanho | Briefing | Estado |
|---|---|---|---|---|---|---|---|
| T1 | Bandos soltos e tiles dominados | - | nova | - | M | `docs/briefs/14_raids-e-bandidos/T1-bandos-e-tiles-dominados.md` | testada |
| T2 | Raids, saque, humor e aviso | T1 | nova | - | G | `docs/briefs/14_raids-e-bandidos/T2-raids-saque-humor-aviso.md` | testada |
| T3 | Limpar o tile, POI de saída e cenários | T1, T2 | nova | - | M | `docs/briefs/14_raids-e-bandidos/T3-limpar-tile-e-cenarios.md` | testada |

Sessão: **nova** (contexto limpo) ou **mesma** (passo curto). Estado: pendente | em andamento | feita | testada.
