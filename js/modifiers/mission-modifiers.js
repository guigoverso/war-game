'use strict';
// ---------- Modificadores: missões no mundo de tiles (?mundo=1; etapa 8.8, feature 15). Valores PROVISÓRIOS: a etapa 11 calibra ----------
// Todo modificador tem um comentário acima: para que serve e o valor padrão. Altere o valor e recarregue o jogo.

// Prazo mínimo de uma missão, em rodadas (a missão vale até a rodada em que foi pega mais o prazo). Padrão: 2
const MS_DEADLINE_MIN=2;
// Rodadas de prazo por tile de distância (caminho do grafo, por terra) entre o quadro e o destino; arredonda para cima e nunca fica abaixo de MS_DEADLINE_MIN. Padrão: 1
const MS_DEADLINE_PER_TILE=1;
// Máximo de missões no quadro de uma vila por rodada (a cidade segue nível x MS.perLvl). Padrão: 3
const MS_VILA_MAX=3;
// Tipos de missão sorteados no quadro da cidade e da vila no mundo de tiles. A vila nunca pede entrega. Padrão: cidade clean e delivery; vila clean e pack
const MS_TYPES_CITY=['clean','delivery'];
const MS_TYPES_VILA=['clean','pack'];
// Distância (em tiles, por terra) do tile do quadro em que a matilha de uma missão pode aparecer: [mínimo, máximo]. Padrão: [1, 4]
const MS_PACK_RANGE=[1,4];
// Metros por tile de distância, só para a conta da recompensa de entrega (a mesma de antes: 70 + metros x 1,2 + sorteio). Padrão: 80
const MS_TILE_METERS=80;
// Distância (em blocos) até quem recebe a entrega no prédio principal de um tile de POI para o [E] aparecer. Padrão: 2.8
const MS_RECEIVER_DIST=2.8;
// Cor do pin 3D que marca no mapa mundi o tile de destino da missão ativa. Padrão: 0xffa31a (dourado alaranjado)
const MS_PIN_COLOR=0xffa31a;
// Altura (em unidades do mapa mundi) da ponta do pin acima do tile e tamanho do pin. Padrão: 13 e 2.6
const MS_PIN_HEIGHT=13;
const MS_PIN_SIZE=2.6;
