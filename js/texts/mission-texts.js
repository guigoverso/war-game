'use strict';
// ---------- Textos: missões no mundo de tiles (etapa 8.8). Um arquivo por categoria; o restante do código só chama estes nomes ----------

// Relatório da rodada (parte atual): uma missão aceita passou do prazo e foi retirada, sem multa. Tom de gente do povo, sem número de rodadas.
const txtMsExpired = titulo => 'O prazo de «' + titulo + '» passou; ninguém mais esperava por isso.';

// Cartão e título da missão de limpar um tile (quadro da prefeitura e livro); a execução é da T3.
const txtMsCleanTitle = bando => 'Limpar a região dos ' + bando;
const txtMsCleanText = bando => 'Os ' + bando + ' tomaram uma estrada dessas bandas. Mande alguém acabar com eles.';
// Cartão da missão de entrega entre tiles (quadro e livro).
const txtMsDeliveryTile = (carga, lugar) => 'Levar ' + carga + ' até ' + lugar + ' antes que o prazo passe.';

// ---- Entrega no tile do destino (T2) ----
// Prazo da missão no quadro, no cartão do livro e na prefeitura: onde levar e até quando (rodada limite). Só o prazo quando a missão não tem destino (limpar).
const txtMsDestDue = (lugar, due) => 'Destino: ' + lugar + ' • Prazo: até a rodada ' + due + '.';
const txtMsDueOnly = due => 'Prazo: até a rodada ' + due + '.';
// Cartão da prefeitura (quadro) onde se entrega: aparece no lugar do botão de aceitar da missão que termina aqui.
const txtMsDeliverHere = 'Entrega aqui.';
// Nome de quem recebe a entrega no prédio principal do tile, por tipo de POI (aparece na linha do [E] e no livro). Tipo sem nome próprio usa o último.
const TXT_MS_RECEIVER = { farm: 'Dono da fazenda', sawmill: 'Chefe da serraria', mine: 'Capataz da mina', hunters: 'Chefe dos caçadores', fort: 'Capitão do forte',
  ruinvil: 'Último morador das ruínas', _: 'Responsável do lugar' };
const txtMsReceiverName = tipo => TXT_MS_RECEIVER[tipo] || TXT_MS_RECEIVER._;
// Linha do [E] perto de quem recebe a entrega no tile do destino.
const txtMsReceiverPrompt = (nome, oque) => 'Entregar ' + oque + ' (' + nome + ')';
// Fala de quem recebe a entrega (legenda ao entregar); tom de gente, sem mecânica.
const txtMsReceiverSay = 'Chegou a tempo. Deixe aí que eu cuido do resto.';
// Toast ao entregar o pacote num tile (o lugar é o nome do tile do destino).
const txtMsDelivered = lugar => '📦 Pacote entregue em ' + lugar + '!';

// ---- Matilha no mundo de tiles (T3) ----
// Título da missão de matilha (quadro, livro, toast de aceitar e de cumprir): a espécie e o tile onde ela anda.
const txtMsPackTitle = (bicho, lugar) => 'Caçar ' + bicho + ' em ' + lugar;
// Cartão da missão de matilha (quadro e livro); tom de gente do povo pedindo ajuda.
const txtMsPackText = (bicho, lugar) => 'Os ' + bicho + ' tomaram conta de um dos lugares de ' + lugar + ' e ninguém mais chega perto. Vá até lá e acabe com eles.';
