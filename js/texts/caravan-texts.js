'use strict';
// ---------- Textos: caravanas do mapa mundi (etapa 8.6). RASCUNHO a aprovar: diário do turno (vai para o relatório da rodada) e rótulos do modo Líder ----------

// Diário do turno / relatório da rodada: o Líder mandou a caravana sair (origem e destino).
const txtCaravanBorn = (de, para) => faI('carroca') + ' Uma caravana deixou ' + de + ' rumo a ' + para + '.';
// Diário: o Líder desfez a caravana.
const txtCaravanDisband = de => faI('carroca') + ' A caravana de ' + de + ' foi desfeita e os guardas voltaram aos seus postos.';
// Diário: bandidos tomaram a caravana do jogador (nome do tile onde foi pega).
const txtCaravanSacked = (de, onde) => faI('caveira') + ' A caravana de ' + de + ' caiu nas mãos de bandidos perto de ' + onde + '.';
// Diário: os guardas rechaçaram os bandidos.
const txtCaravanSaved = (de, onde) => faI('carroca') + ' Os guardas da caravana de ' + de + ' botaram os bandidos para correr perto de ' + onde + '.';
// Caixa do modo Líder: título da lista, linha de cada caravana e botões (marcar rota, confirmar, cancelar, desfazer).
const txtCaravanTitle = n => faI('carroca') + ' Caravanas (' + n + ')';
const txtCaravanRow = (de, para) => de + ' ⇄ ' + para;
const TXT_CARAVAN_START = faI('carroca') + ' Marcar rota de caravana';
const TXT_CARAVAN_PICK = 'Escolha a cidade de destino';
const TXT_CARAVAN_CANCEL = 'Cancelar';
const TXT_CARAVAN_SEND = faI('carroca') + ' Enviar a caravana';
// Custo mostrado numa linha antes do botão de enviar.
const txtCaravanCost = (gold, pt) => 'Custo: ◉' + gold + (pt ? ' + ' + pt + ' ação do líder' : '');
const txtCaravanDel = de => 'Desfazer a caravana de ' + de;
// Motivo de a rota não valer (mostrado no lugar do botão de confirmar).
const TXT_CARAVAN_WHY = { turno: 'Ação do líder', cidade: 'Só a partir de uma cidade sua.', uma: 'Essa cidade já recebe uma caravana sua', destino: 'Escolha outra cidade.',
  rota: 'Não há estrada até lá.', ponto: 'Sem ações do líder.', ouro: 'Ouro insuficiente.' };
// Painel do ator no mapa mundi: guardas e cidades que ela abastece.
const TXT_CARAVAN_GUARDS = 'Guardas', TXT_CARAVAN_FEEDS = 'Abastece';
// Livro > cidade: situação de um recurso que a cidade produz (necessidade 0) e o que é suprido por uma caravana sua (mesma cor do "✔").
const TXT_BOOK_PRODUCES = 'produz', TXT_BOOK_CARAVAN_FED = 'suprido pela caravana';
// Aviso na tela (mapa mundi) e no livro (Resumo): a caravana do jogador está sendo atacada, e onde. Botão: leva a câmera ao tile.
const txtCaravanAlert = (de, onde) => faI('espadas') + ' Bandidos caíram sobre a caravana de ' + de + ', em ' + onde + '.';
const TXT_CARAVAN_GOTO = 'Ver o lugar', TXT_CARAVAN_ALERT_OK = 'Fechar';
// Relatório da rodada atual (livro, Resumo): o mesmo aviso, com o botão que leva a câmera do mapa mundi ao tile (tratado em book.js, data-a=cvview).
const txtCaravanAlertBook = (de, onde, tile) => txtCaravanAlert(de, onde) + ' <button class="ldmini" data-a="cvview" data-t="' + tile + '">' + TXT_CARAVAN_GOTO + '</button>';
