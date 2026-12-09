# T8 — Ataque à cidade rebelde (itens 3, 4 e 5 da segunda lista)

## Decisões (juntar ao decisoes.md)
- T8-1. Item 3: no Ataque à cidade rebelde, `battleTickCatchUp` (`js/local/battle.js`) usa o raio de entrada (`geo.rebel.edgeR` = meia-largura da cidade + `REBT.enter`) mais a folga `REBT.teleMargin` (12). Dentro dele, o soldado a mais de `BATTLE_MOD.teleFar` do jogador vai para a formação dele (`battleFormSpot`), em vez de para a borda do raio de alerta (que ficava dentro da cidade e nunca valia na borda).
- T8-2. Item 4: as bandeiras verdes eram os mastros dos geradores (`battleAddGen`): os 3 pontos de surgimento dos reforços rebeldes (`battleSatSpots`, dentro da cidade) na cor da facção rebelde. A lógica de surgimento é a mesma; só não há mais mastro 3D (`g.group = null`) nem o quadrado do Mapa M/minimapa (`g.noMark`, `battleMarks`). Os anéis de raio (`showRings`) continuam.
- T8-3. Item 5: a bandeira do centro da praça era o mastro do gerador do alvo (`T.gen`, sem reserva, criado por `battleStartAtaque`); sai pela mesma regra de T8-2 (só quando `BATTLE.geo.rebel`). `battleBuildTarget` já não desenhava mastro para rebeldes. Fora da rebelião nada muda.
- T8-4. Novo modificador `REBT.teleMargin` em `rebel-modifiers.js`. Sem textos nem avisos novos.

## Parágrafo para o MAPA (seção Etapa 8.9)
Ataque rebelde (T8): `battleAddGen` não ergue mastro nem marca (`g.noMark`) dos geradores inimigos quando `BATTLE.geo.rebel` (surgimento dos reforços e centro do alvo); `battleTickCatchUp` leva à formação do jogador os soldados longe dele quando ele está a `geo.rebel.edgeR + REBT.teleMargin` do centro (`edgeR` montado em `tbRetakeStart`).
