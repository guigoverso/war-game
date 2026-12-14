'use strict';
// ---------- Textos dos batalhões (aba ⚔ Batalhões do Livro, feature 17 T1). PROVISÓRIOS: o usuário ainda revisa ----------
// Nome padrão de um batalhão novo (n = ordem de criação). Aparece na aba Batalhões e onde o batalhão é citado.
const txtBatDefaultName = n => n + 'º Batalhão';
// Título da aba no Livro.
const TXT_BAT_TAB = '⚔ Batalhões';
// Botões e rótulos da aba.
const TXT_BAT_NEW = 'Novo batalhão';
const TXT_BAT_TRANSFER = 'Transferir';
const TXT_BAT_SEE_MAP = 'Ver no mapa';
const TXT_BAT_RENAME = '✏ Renomear';
const TXT_BAT_NONE = 'Você ainda não tem batalhões.';
const TXT_BAT_PICK_CITY = 'Onde ele nasce?';
// Nome pedido ao renomear (prompt).
const TXT_BAT_RENAME_ASK = 'Nome do batalhão:';
// Linha do card: número, nome e soldados (o comandante vai junto).
const txtBatCard = (i, b, n) => i + '. ' + b.nome + ' — ' + n + ' soldado' + (n === 1 ? '' : 's');
const txtBatSoldiers = n => '<b>' + n + '</b> soldado' + (n === 1 ? '' : 's') + ' (com o comandante)';
const txtBatWhere = nome => 'Está em <b>' + nome + '</b>';
// Popup de transferência: destino e a barra deslizante.
const txtBatTransferTitle = nome => 'Transferir soldados de ' + nome;
const txtBatTransferTo = nome => 'Para: ' + nome;
const txtBatTransferN = n => 'Passar ' + n + ' soldado' + (n === 1 ? '' : 's');
const TXT_BAT_TRANSFER_OK = 'Passar';
// Custo mostrado ao lado dos botões que gastam ação ou ouro.
const txtBatCost = (acoes, ouro) => '(' + (acoes ? acoes + ' ação' : '') + (acoes && ouro ? ' + ' : '') + (ouro ? '◉' + ouro : '') + ')';
// Motivos dos botões apagados (hover/título).
const TXT_BAT_WHY = {
  cidade: 'Só numa cidade ou vila sua', sem_outro: 'Nenhum outro batalhão aqui', ponto: 'Sem ações', turno: 'Só no turno do Líder',
  teto: 'Já são todos os batalhões que o seu nível comporta', ouro: 'Ouro não basta', vazio: 'Sem soldados para passar', cheio: 'O outro já está cheio',
  encontro: 'Há um encontro a resolver', dentro: 'Fora do tile só no mapa mundi', tile: 'Só no mesmo tile'
};
