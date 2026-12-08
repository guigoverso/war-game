'use strict';
// ---------- Textos: missões no mundo de tiles (etapa 8.8). Um arquivo por categoria; o restante do código só chama estes nomes ----------

// Relatório da rodada (parte atual): uma missão aceita passou do prazo e foi retirada, sem multa. Tom de gente do povo, sem número de rodadas.
const txtMsExpired = titulo => 'O prazo de «' + titulo + '» passou; ninguém mais esperava por isso.';

// Cartão e título da missão de limpar um tile (quadro da prefeitura e livro); a execução é da T3.
const txtMsCleanTitle = bando => 'Limpar a região dos ' + bando;
const txtMsCleanText = bando => 'Os ' + bando + ' tomaram uma estrada dessas bandas. Mande alguém acabar com eles.';
// Cartão da missão de entrega entre tiles (quadro e livro).
const txtMsDeliveryTile = (carga, lugar) => 'Levar ' + carga + ' até ' + lugar + ' antes que o prazo passe.';
