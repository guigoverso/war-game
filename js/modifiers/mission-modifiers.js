'use strict';
// ---------- Modificadores: missões no mundo de tiles (?mundo=1; etapa 8.8, feature 15). Valores PROVISÓRIOS: a etapa 11 calibra ----------
// Todo modificador tem um comentário acima: para que serve e o valor padrão. Altere o valor e recarregue o jogo.

// Prazo mínimo de uma missão, em rodadas (a missão vale até a rodada em que foi pega mais o prazo). Padrão: 2
const MS_DEADLINE_MIN=2;
// Rodadas de prazo por tile de distância (caminho do grafo, por terra) entre o quadro e o destino; arredonda para cima e nunca fica abaixo de MS_DEADLINE_MIN. Padrão: 1
const MS_DEADLINE_PER_TILE=1;
// Máximo de missões no quadro de uma vila por rodada (a cidade segue nível x MS.perLvl). Padrão: 3
const MS_VILA_MAX=3;
// Tipos de missão sorteados no quadro da cidade e da vila no mundo de tiles. A vila nunca pede entrega. Padrão: cidade clean, delivery e pack; vila clean e pack
const MS_TYPES_CITY=['clean','delivery','pack'];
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
// ---- Matilha e limpar (T3) ----
// Distância da câmera do mapa mundi ao tile alvo quando se clica em "Ver no mapa" numa missão do livro (menor = mais perto). Padrão: 55
const MS_MAP_ZOOM=55;
// Espécies que uma missão de matilha pode sortear no mundo de tiles (a espécie define o ícone no mapa mundi). Padrão: lobo, urso, aranha, javali e escorpião
const MS_PACK_SPECIES=['wolf','bear','spider','boar','scorpion'];
// Tipos de POI secundário que a matilha de uma missão nunca toma (ela toma um POI do tile alvo que não seja o principal). Padrão: ruínas, vila em escombros e ponte
const MS_PACK_POI_SKIP=['ruins','ruinvil','bridge'];
// Quantos bichos a matilha tem quando toma um POI (o POI inteiro), por espécie: [mínimo, máximo]. A matilha do mato segue a de antes. Padrão: lobo 7-10, urso 3-4, aranha 6-9, javali 5-7, escorpião 7-10
const MS_PACK_POI_COUNT={wolf:[7,10],bear:[3,4],spider:[6,9],boar:[5,7],scorpion:[7,10]};
// Raio (em blocos) em que os bichos se espalham pelo POI tomado, além dos 2 do centro. Padrão: 6
const MS_PACK_POI_SPREAD=6;
// Distância (em blocos) do jogador em que a matilha aparece quando o tile alvo não tem POI secundário: [mínimo, máximo]. Padrão: [18, 26]
const MS_PACK_SPAWN_DIST=[18,26];
// Ícone da espécie no mapa mundi: altura acima do tile (unidades do mapa mundi) e escala do boneco de voxels. Padrão: 9 e 3
const MS_PACK_ICON_UP=9;
const MS_PACK_ICON_SCALE=3;
